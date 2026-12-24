/* Fallback mưa chữ/ảnh (phong cách bản clean) — chỉ chạy khi khung 3D gửi trạng thái "flat"
   (thiết bị không có WebGL2 / khung 3D không sẵn sàng). Luồng chính có WebGL dùng mưa 3D
   trong nền 3D (index.html?bg=house). */
(() => {
  const start = () => {
    const dialog = document.getElementById('winter-window');
    if (!dialog) return;
    let layer = null;
    let token = 0;
    const clear = () => {
      token++;
      if (layer) layer.remove();
      layer = null;
    };
    const safeUrl = (value) => {
      try {
        const url = new URL(String(value || ''), document.baseURI);
        return url.origin === location.origin ? url.href : '';
      } catch {
        return '';
      }
    };
    const paint = async () => {
      if (!dialog.open || layer) return;
      const current = ++token;
      let data = {};
      try {
        data = (await window.noelDraft?.get?.('window')) || {};
      } catch {}
      if (current !== token || !dialog.open) return;
      const host = dialog.querySelector('.winter-view');
      if (!host) return;
      const photos = (Array.isArray(data.blobs) ? data.blobs : [])
        .map((item) => (typeof item === 'string' ? safeUrl(item) : ''))
        .filter(Boolean)
        .slice(0, 10);
      const wishes = (Array.isArray(data.lines) ? data.lines : [])
        .map((line) => String(line || '').trim())
        .filter(Boolean)
        .slice(0, 10);
      if (!photos.length && !wishes.length) return;
      layer = document.createElement('div');
      layer.className = 'house-window-rain';
      layer.setAttribute('aria-hidden', 'true');
      const rows = innerWidth < 600 ? 5 : 6;
      for (let row = 0; row < rows; row++) {
        const isWish = row % 2 === 1;
        const pool = isWish ? wishes : photos;
        if (!pool.length) continue;
        const el = document.createElement('span');
        el.className = 'fall ' + (isWish ? 'wish' : 'photo');
        const left = isWish
          ? 34 + (32 * ((row * 7) % rows)) / Math.max(1, rows - 1)
          : 14 + (72 * ((row * 3) % rows)) / Math.max(1, rows - 1);
        const duration = isWish ? 23 : 19;
        const delay = -((row * duration) / rows).toFixed(2);
        el.style.left = left.toFixed(2) + '%';
        el.style.setProperty('--duration', duration + 's');
        el.style.setProperty('--delay', delay + 's');
        el.style.setProperty('--drift', (row % 2 ? -22 : 26) + 'px');
        el.style.setProperty('--tilt', ((row * 11) % 9) - 4 + 'deg');
        let index = row;
        const render = () => {
          const value = pool[index % pool.length];
          index += rows;
          if (isWish) {
            el.textContent = value.slice(0, 60);
            return;
          }
          const img = document.createElement('img');
          img.alt = '';
          img.decoding = 'async';
          img.loading = 'eager';
          img.src = value;
          img.addEventListener('error', () => img.remove(), { once: true });
          el.replaceChildren(img);
        };
        render();
        el.addEventListener('animationiteration', render);
        layer.append(el);
      }
      host.append(layer);
    };
    window.addEventListener('noel-window-flat', () => {
      if (dialog.open) paint();
    });
    dialog.addEventListener('close', clear);
    new MutationObserver(() => {
      if (!dialog.open) clear();
    }).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
