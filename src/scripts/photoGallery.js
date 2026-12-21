export default function mountGallery(root, photos, title) {
  root.innerHTML = `<section class="pg-gallery" aria-label="${title} installation views">
  <div class="pg-track" tabindex="0" role="group" aria-label="Use left and right arrow keys to rotate photographs">${photos
    .map(
      (src, i) =>
        `<img draggable="false" src="${src}" alt="${title}, installation view ${
          i + 1
        }">`
    )
    .join("")}</div>
  <div class="pg-bar"><output aria-live="polite"></output><button type="button" aria-label="Previous photograph">←</button><button type="button" aria-label="Next photograph">→</button></div></section>`;
  const row = root.querySelector(".pg-track"),
    count = root.querySelector("output");
  const imgs = [...row.querySelectorAll("img")],
    n = imgs.length;
  const wrap = (x) => ((x % n) + n) % n,
    pad = (x) => String(x).padStart(2, "0");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const step = (28 * Math.PI) / 180,
    radius = 0.37 / Math.tan(step / 2) + 0.015 / Math.sin(step);
  let pos = 0,
    goal = 0,
    frame = 0,
    drag = null,
    moved = false;
  function paint() {
    const w = row.clientWidth,
      active = wrap(Math.round(pos));
    imgs.forEach((img, i) => {
      const d = wrap(i - pos + n / 2) - n / 2,
        t = Math.min(1, Math.abs(d));
      img.style.visibility = Math.abs(d) > 1.55 ? "hidden" : "visible";
      img.setAttribute("aria-hidden", String(i !== active));
      // Slide portrait photos toward the visible edge as they rotate out.
      img.style.objectPosition = `${50 - Math.sign(d) * t * 50}% 50%`;
      const a = d * step,
        r = w * radius;
      const scale = 1 - 0.2 * t * t * (3 - 2 * t);
      // Keep the viewport edge at 20% of the side photo after perspective projection.
      const inset =
        w *
        0.74 *
        (0.5 - 0.2) *
        (1 - scale) *
        (Math.cos(step) - (0.5 * Math.sin(step)) / 2.4);
      const x = r * Math.sin(a) - Math.sign(d) * inset;
      img.style.transform =
        "translate3d(" +
        x +
        "px,0," +
        r * (Math.cos(a) - 1) +
        "px) rotateY(" +
        a +
        "rad) scale(" +
        scale +
        ")";
      img.style.filter =
        t < 0.001
          ? "none"
          : "blur(" + t * Math.max(2, Math.min(w * 0.005, 6)) + "px)";
      img.style.opacity = 1 - 0.32 * t;
      img.style.zIndex = String(10 - Math.round(Math.abs(d) * 5));
    });
    const label = pad(active + 1) + " / " + pad(n);
    if (count.textContent !== label) count.textContent = label;
  }
  function settle(next) {
    cancelAnimationFrame(frame);
    goal = next;
    const start = pos,
      time = performance.now();
    function tick(now) {
      const t = reduced.matches
        ? 1
        : Math.min(1, Math.max(0, (now - time) / 450));
      pos = start + (goal - start) * (1 - Math.pow(1 - t, 3));
      if (t === 1) pos = goal = wrap(goal);
      paint();
      frame = t < 1 ? requestAnimationFrame(tick) : 0;
    }
    tick(time);
  }
  function move(delta) {
    if (!drag) settle(goal + delta);
  }
  row.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    moved = false;
    drag = { id: e.pointerId, x: e.clientX, time: performance.now() };
  };
  row.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = drag.x - e.clientX;
    if (!moved) {
      if (Math.abs(dx) < 5) return;
      moved = true;
      row.setPointerCapture(e.pointerId);
      cancelAnimationFrame(frame);
      drag.start = pos;
    }
    pos = drag.start + dx / (row.clientWidth * 0.74);
    paint();
  };
  row.onpointerup =
    row.onpointercancel =
    row.onlostpointercapture =
      (e) => {
        if (!drag || drag.id !== e.pointerId) return;
        const prev = drag;
        drag = null;
        if (!moved) return;
        const shift = pos - prev.start;
        const flick =
          performance.now() - prev.time < 290 && Math.abs(shift) > 0.05;
        const direction =
          e.type === "pointerup" && (flick || Math.abs(shift) > 0.17)
            ? Math.sign(shift)
            : 0;
        settle(Math.round(pos + direction * 0.34));
      };
  row.onclick = (e) => {
    const i = imgs.indexOf(e.target);
    if (moved || frame || i < 0) {
      e.stopPropagation();
      return;
    }
    if (i !== pos) {
      e.stopPropagation();
      move(wrap(i - pos) === 1 ? 1 : -1);
    }
  };
  let wheelTime = -Infinity,
    sum = 0;
  row.addEventListener(
    "wheel",
    (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || e.ctrlKey) return;
      e.preventDefault();
      const now = performance.now();
      if (now - wheelTime > 150) sum = 0;
      wheelTime = now;
      if (sum === null) return;
      sum += e.deltaX * (e.deltaMode ? 16 : 1);
      if (Math.abs(sum) > 18) {
        move(Math.sign(sum));
        sum = null;
      }
    },
    { passive: false }
  );
  root
    .querySelectorAll("button")
    .forEach((button, i) => (button.onclick = () => move(i ? 1 : -1)));
  root.onkeydown = (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      if (!e.repeat || !frame) move(e.key === "ArrowLeft" ? -1 : 1);
    }
  };
  const observer = new ResizeObserver(() => {
    if (!row.isConnected) observer.disconnect();
    else paint();
  });
  observer.observe(row);
  paint();
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}
