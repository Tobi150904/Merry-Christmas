/* Unified Noel app bridge: one document, one lifecycle, no iframe. */
(() => {
  'use strict';
  const layer = document.getElementById('unified-room-layer');
  const roomEntry = document.getElementById('room-entry');
  const room = document.getElementById('room');
  const roomEnter = document.getElementById('enter-room');
  const windowDialog = document.getElementById('winter-window');
  const snow = document.getElementById('snow');
  const webgl = document.getElementById('webglCanvas');
  if (!layer || !roomEntry || !room) return;

  const state = {
    scene: 'gift',
    roomPrepared: true,
    roomEntered: false,
    windowOpen: false,
    transitioning: false,
    windowReady: false,
  };
  const scenes = Object.freeze({ gift: 'gift', room: 'room', window: 'window' });
  let enterTimer = 0;
  let enterFallbackTimer = 0;

  function finishRoomEntry() {
    if (state.roomEntered) return;
    state.roomEntered = true;
    roomEntry.hidden = true;
    room.hidden = false;
    room.inert = false;
    room.dispatchEvent(new Event('room-entered'));
    window.dispatchEvent(new Event('resize'));
  }

  function setWorldCanvas(active) {
    document.documentElement.classList.toggle('noel-window-world', active);
    // Only the 3D world canvas (#snow) owns the orbit controls. #webglCanvas is stacked on top of
    // it, so it must let drags through or the tree/snow/rain world can never be rotated.
    if (snow) {
      snow.style.pointerEvents = active ? 'auto' : '';
      snow.setAttribute('aria-hidden', active ? 'false' : 'true');
    }
    if (webgl) webgl.style.pointerEvents = active ? 'none' : '';
  }

  function setScene(scene, { fromWindow = false } = {}) {
    state.scene = scene;
    state.windowOpen = scene === scenes.window;
    document.documentElement.dataset.noelScene = scene;
    layer.hidden = scene !== scenes.room && scene !== scenes.window;
    setWorldCanvas(scene === scenes.window);

    if (scene === scenes.room) {
      // Coming back from the window keeps the chibi inside the room (no door screen again).
      roomEntry.hidden = fromWindow ? state.roomEntered : false;
      room.hidden = false;
      room.style.visibility = '';
      room.inert = false;
      // Arrive in front of the door and wait: the chibi only goes inside when the user opens the door.
      clearTimeout(enterTimer);
      clearTimeout(enterFallbackTimer);
      // The room measures its layout while the layer is still hidden (0x0); re-measure once it is visible.
      // Returning from the window keeps the layout (the room was only visibility-hidden), and synthetic
      // resize events here would land mid zoom-out: the 3D renderer would clear and reallocate its buffers
      // while the window is still showing it. closeWindow() re-measures after the animation if needed.
      if (!fromWindow) {
        requestAnimationFrame(() => {
          window.dispatchEvent(new Event('resize'));
          requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
        });
      }
    }
    if (scene === scenes.window) {
      roomEntry.hidden = true;
      // visibility (not display:none) keeps the room's layout, decoded images and compositor layers alive,
      // so the zoom-out back into the room does not re-layout and re-raster everything in its first frame.
      room.style.visibility = 'hidden';
      room.inert = true;
      state.windowReady = true;
      state.windowViewport ??= `${innerWidth}x${innerHeight}`;
    }
    window.dispatchEvent(new CustomEvent('noel:scene-changed', { detail: { scene } }));
  }

  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const APPROACH_MS = 3000;
  const CROSSFADE_AT = 0.72;

  const isLandscape = matchMedia('(min-width:780px) and (min-aspect-ratio:1/1), (orientation:landscape) and (max-height:540px)').matches;
  // CSS background images of the hidden layer are never fetched until it is shown, so list them here.
  const CSS_ART = [
    'nha-tuyet-canh-cua', 'nha-tuyet-ben-ngoai', 'bau-troi-dem', 'gac-mai-san-go', 'gac-mai-noel-doc',
    'cay-thong-gac-mai', 'ban-trai-tim', 'cassette-do', 'giay-thu-buu-dien',
  ].map(name => `./lop-phong/${name}.webp`);
  const COURIER_ART = ['away', 'back', 'push', 'front', 'side', 'angle', 'hug', 'offer', 'return']
    .map(name => `./lop-phong/courier/${name}.webp`);

  const decoded = new Map();
  function decodeImage(src) {
    const key = new URL(src, document.baseURI).href;
    if (decoded.has(key)) return decoded.get(key);
    const img = new Image();
    img.decoding = 'async';
    img.src = key;
    const job = (img.decode ? img.decode() : new Promise((ok, fail) => { img.onload = ok; img.onerror = fail; }))
      .catch(() => {});
    decoded.set(key, job);
    return job;
  }

  let roomPreload = null;
  // Fetch and decode every picture the house/door/room needs, off the main paint path.
  function preloadRoom() {
    if (roomPreload) return roomPreload;
    const urls = new Set([...CSS_ART, ...COURIER_ART]);
    for (const img of layer.querySelectorAll('img')) {
      img.loading = 'eager';
      const src = img.currentSrc || img.src;
      if (src) urls.add(src);
    }
    const hero = [...urls].filter(u => /nha-tuyet|gac-mai|bau-troi/.test(u));
    const rest = [...urls].filter(u => !hero.includes(u));
    roomPreload = Promise.all(hero.map(decodeImage)).then(() => { Promise.all(rest.map(decodeImage)); });
    return roomPreload;
  }
  const kickPreload = () => (window.requestIdleCallback || (fn => setTimeout(fn, 400)))(preloadRoom, { timeout: 2500 });
  if (document.readyState === 'complete') kickPreload();
  else window.addEventListener('load', kickPreload, { once: true });

  // "Về nhà": camera 3D bay tới ngôi nhà trong nền; khi đã gần cửa, ảnh ngôi nhà tuyết hoà dần
  // lên trên cùng khung hình rồi chibi mở cửa. Một luồng liền mạch, không đổi trang.
  async function goHome() {
    if (state.transitioning || state.scene !== scenes.gift) return;
    state.transitioning = true;
    // Dừng tuyệt đối nhạc màn quà trước khi bắt đầu bay vào căn phòng.
    try { window.__stopGiftMusic?.(); } catch (_) {}
    const root = document.documentElement;
    root.classList.add('noel-home-loading');
    await Promise.race([preloadRoom(), wait(6000)]);
    root.classList.remove('noel-home-loading');
    root.classList.add('noel-home-transition', 'noel-home-morph');
    window.__gsbg?.resume?.();
    const approach = Promise.resolve(window.__gsbg?.approachHome?.({ ms: APPROACH_MS })).catch(() => {});
    await wait(APPROACH_MS * CROSSFADE_AT);
    const doorControls = [roomEnter, document.getElementById('door-handle')].filter(Boolean);
    for (const el of doorControls) el.disabled = true;
    try {
      setScene(scenes.room);
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      // The layer is now laid out (still transparent), so <picture> has chosen its source: decode exactly what will paint.
      const doorArt = [...roomEntry.querySelectorAll('img:not([hidden])')];
      await Promise.race([
        Promise.allSettled(doorArt.map(img => img.decode ? img.decode() : Promise.resolve())),
        wait(5000),
      ]);
      root.classList.add('noel-home-in');
      root.classList.remove('noel-home-transition');
      // Never let a slow or stalled 3D camera keep the door locked.
      await Promise.all([Promise.race([approach, wait(2500)]), wait(1500)]);
    } finally {
      root.classList.remove('noel-home-morph', 'noel-home-in', 'noel-home-transition');
      try { window.__gsbg?.pause?.(); } catch (_) {}
      for (const el of doorControls) el.disabled = false;
      state.transitioning = false;
      roomEnter?.focus({ preventScroll: true });
    }
  }

  function openWindow() {
    state.windowOpen = true;
    setScene(scenes.window);
    try {
      window.__gsbg?.resume?.();
      window.__gsbg?.setFieldVisible?.(true);
      // The camera already flew to the tree overview during the window zoom; enable drag + auto-rotate.
      window.__gsbg?.setOrbit?.({ enabled: true, speed: -0.18 });
    } catch (_) {}
  }

  // Back to the room but keep rendering: the window zoom-out still shows the 3D world.
  function leaveWindow() {
    try { window.__gsbg?.setOrbit?.({ enabled: false }); } catch (_) {}
    if (state.scene === scenes.window) setScene(scenes.room, { fromWindow: true });
  }

  function closeWindow() {
    state.windowOpen = false;
    try {
      window.__gsbg?.setOrbit?.({ enabled: false });
      window.__gsbg?.hideRain?.();
      window.__gsbg?.pause?.();
    } catch (_) {}
    try { if (windowDialog?.open) windowDialog.close(); } catch (_) {}
    if (state.scene !== scenes.room) setScene(scenes.room, { fromWindow: true });
    // Only re-measure once the zoom-out is over, and only if the viewport really changed meanwhile.
    const viewportAtOpen = state.windowViewport;
    state.windowViewport = null;
    if (viewportAtOpen && viewportAtOpen !== `${innerWidth}x${innerHeight}`) {
      requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
    }
  }

  window.__noelApp = { state, scenes, go: setScene, goHome, openWindow, leaveWindow, closeWindow };
  // Only one chibi may be on screen: the room's avatar stays hidden until the outdoor guide crosses the threshold.
  room?.addEventListener('room-threshold', () => document.documentElement.classList.add('noel-avatar-live'));
  room?.addEventListener('room-entered', () => {
    document.documentElement.classList.add('noel-avatar-live');
    state.roomEntered = true;
    clearTimeout(enterFallbackTimer);
    roomEntry.hidden = true;
  });
})();
