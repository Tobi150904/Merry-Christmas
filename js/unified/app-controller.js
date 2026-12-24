/* Unified Noel app bridge: one document, one lifecycle, no iframe. */
(() => {
  'use strict';
  const layer = document.getElementById('unified-room-layer');
  const roomEntry = document.getElementById('room-entry');
  const room = document.getElementById('room');
  const roomEnter = document.getElementById('enter-room');
  const finale = document.getElementById('finale');
  const homeButton = document.getElementById('unified-go-home');
  const windowDialog = document.getElementById('winter-window');
  const snow = document.getElementById('snow');
  const webgl = document.getElementById('webglCanvas');
  if (!layer || !roomEntry || !room || !homeButton) return;

  const state = {
    scene: 'gift',
    roomPrepared: true,
    roomEntered: false,
    windowOpen: false,
    transitioning: false,
    windowReady: false,
  };
  const scenes = Object.freeze({ gift: 'gift', finale: 'finale', room: 'room', window: 'window' });
  let enterTimer = 0;
  let enterFallbackTimer = 0;

  function finishRoomEntry() {
    if (state.roomEntered) return;
    state.roomEntered = true;
    roomEntry.hidden = true;
    room.hidden = false;
    room.inert = false;
    room.dispatchEvent(new Event('room-entered'));
  }

  function setWorldCanvas(active) {
    document.documentElement.classList.toggle('noel-window-world', active);
    for (const canvas of [snow, webgl]) {
      if (!canvas) continue;
      canvas.style.pointerEvents = active ? 'auto' : '';
      canvas.setAttribute('aria-hidden', active ? 'false' : 'true');
    }
  }

  function setScene(scene) {
    state.scene = scene;
    state.windowOpen = scene === scenes.window;
    document.documentElement.dataset.noelScene = scene;
    layer.hidden = scene !== scenes.room && scene !== scenes.window;
    setWorldCanvas(scene === scenes.window);

    if (scene === scenes.room) {
      roomEntry.hidden = false;
      room.hidden = false;
      room.inert = false;
      if (!state.roomEntered) {
        clearTimeout(enterTimer);
        clearTimeout(enterFallbackTimer);
        enterTimer = setTimeout(() => {
          if (!state.roomEntered && roomEnter && !roomEnter.disabled) {
            roomEnter.click();
            enterFallbackTimer = setTimeout(() => {
              if (!state.roomEntered && !roomEntry.hidden) finishRoomEntry();
            }, 6500);
          }
        }, 900);
      }
      room.dispatchEvent(new Event('room-opening'));
    }
    if (scene === scenes.window) {
      roomEntry.hidden = true;
      room.hidden = true;
      room.inert = true;
      state.windowReady = true;
    }
    window.dispatchEvent(new CustomEvent('noel:scene-changed', { detail: { scene } }));
  }

  async function goHome() {
    if (state.transitioning) return;
    state.transitioning = true;
    homeButton.disabled = true;
    homeButton.classList.remove('on');
    document.documentElement.classList.add('noel-home-transition');
    try {
      window.__gsbg?.resume?.();
      await window.__gsbg?.approachHome?.({ ms: 2400 });
    } catch (_) {}
    setScene(scenes.room);
    setTimeout(() => document.documentElement.classList.remove('noel-home-transition'), 80);
    state.transitioning = false;
  }

  function revealHomeAction() {
    if (!finale || finale.hidden) return;
    homeButton.hidden = false;
    homeButton.classList.add('on');
    document.documentElement.dataset.noelScene = scenes.finale;
  }

  function openWindow() {
    state.windowOpen = true;
    setScene(scenes.window);
    try {
      window.__gsbg?.resume?.();
      window.__gsbg?.setFieldVisible?.(true);
      window.__gsbg?.overview?.({ factor: 1.14, ms: 900, orbit: true });
    } catch (_) {}
  }

  function closeWindow() {
    state.windowOpen = false;
    try { window.__gsbg?.hideRain?.(); window.__gsbg?.pause?.(); } catch (_) {}
    try { if (windowDialog?.open) windowDialog.close(); } catch (_) {}
    setScene(scenes.room);
  }

  window.__noelApp = { state, scenes, go: setScene, goHome, openWindow, closeWindow };
  homeButton.addEventListener('click', goHome);
  window.addEventListener('noel:finale-complete', () => {
    if (finale && !finale.hidden && finale.classList.contains('finale-complete') && state.scene === scenes.gift) revealHomeAction();
  });
  room?.addEventListener('room-entered', () => {
    state.roomEntered = true;
    clearTimeout(enterFallbackTimer);
    roomEntry.hidden = true;
  });
  document.addEventListener('click', e => {
    if (e.target.closest?.('.winter-return')) closeWindow();
  });
  new MutationObserver(() => {
    if (finale && !finale.hidden && finale.classList.contains('finale-complete') && state.scene === scenes.gift) revealHomeAction();
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
})();
