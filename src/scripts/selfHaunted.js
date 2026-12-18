import photo1 from "../assets/S (Self-Haunted)/1.jpg";
import photo2 from "../assets/S (Self-Haunted)/2.jpg";
import photo3 from "../assets/S (Self-Haunted)/3.jpg";
import photo4 from "../assets/S (Self-Haunted)/4.jpg";
import photo5 from "../assets/S (Self-Haunted)/5.jpg";
import photo6 from "../assets/S (Self-Haunted)/6.jpg";
import timeline from "../assets/S (Self-Haunted)/timeline.jpg";
function mountGallery(root, photos) {
  root.innerHTML = `<section class="pg-gallery" aria-label="Self-Haunted installation views">
  <div class="pg-track" tabindex="0" role="group" aria-label="Use left and right arrow keys to rotate photographs">${photos
    .map(
      (src, i) =>
        `<img draggable="false" src="${src}" alt="Self-Haunted, installation view ${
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

// Image bounds on the 1100 × 618.75 reference canvas.
function mountTimeline(root, source) {
  const regions = [
    [152, 129, 151, 122, "Venue floor plan"],
    [152, 264.6, 114.3, 85.6, "Site survey, main gallery"],
    [275.2, 264.6, 63.8, 85.6, "Site survey, entrance"],
    [372, 130.6, 212, 121, "Spatial design rendering"],
    [372, 260, 318.7, 189.8, "Exhibition view"],
    [696.8, 126, 130.8, 263.1, "Self-Haunted promotion"],
    [836.6, 284.7, 150.3, 165.2, "Installation in progress"],
  ];
  const W = 1100,
    H = 618.75;
  const panel = document.createElement("section");
  panel.className = "pg-plan";
  panel.setAttribute(
    "aria-label",
    "Self-Haunted project timeline, September to November 2026. Opening November 19, 2026."
  );

  panel.style.backgroundImage = 'url("' + source + '")';
  const zoom = document.createElement("div");
  zoom.className = "pg-enlarge";
  zoom.setAttribute("aria-hidden", "true");
  zoom.hidden = true;
  if (zoom.showPopover) zoom.setAttribute("popover", "manual");
  panel.append(zoom);
  root.append(panel);
  let active = null;
  let cleanup = () => {};
  function show(button, region, hover = false) {
    if (button === active) return;
    cleanup();
    const listeners = new AbortController();
    const dismiss = () => {
      listeners.abort();
      if (zoom.hidePopover && !zoom.hidden) zoom.hidePopover();
      zoom.hidden = true;
      active = null;
    };
    cleanup = dismiss;
    active = button;
    const [x, y, w, h] = region,
      rect = button.getBoundingClientRect();
    const scale = Math.min(
      (innerWidth - 32) / w,
      (innerHeight * 0.79) / h,
      Math.max(440 / w, (rect.width * 2.15) / w),
      4.35
    );
    const width = w * scale,
      height = h * scale;
    const left = Math.max(
      16,
      Math.min(innerWidth - width - 16, rect.left + (rect.width - width) / 2)
    );
    const top = Math.max(
      12,
      Math.min(innerHeight - height - 12, rect.top + (rect.height - height) / 2)
    );
    Object.assign(zoom.style, {
      width: width + "px",
      height: height + "px",
      left: left + "px",
      top: top + "px",
      backgroundImage: panel.style.backgroundImage,
      backgroundSize: W * scale + "px " + H * scale + "px",
      backgroundPosition: -x * scale + "px " + -y * scale + "px",
    });
    zoom.classList.toggle("is-hovered", hover);
    zoom.hidden = false;
    if (zoom.showPopover) zoom.showPopover();
    const opts = { signal: listeners.signal, capture: true };
    if (hover) {
      zoom.addEventListener("pointerleave", dismiss, opts);
    } else {
      window.addEventListener("scroll", dismiss, opts);
    }
    window.addEventListener("resize", dismiss, opts);
    window.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape") dismiss();
      },
      opts
    );
    window.addEventListener(
      "pointerdown",
      (e) => {
        if (e.target !== button && e.target !== zoom) dismiss();
      },
      opts
    );
  }
  for (const region of regions) {
    const [x, y, w, h, label] = region;
    const button = document.createElement("button");
    button.className = "pg-area";
    button.type = "button";
    button.setAttribute("aria-label", "Enlarge " + label);
    Object.assign(button.style, {
      left: (100 * x) / W + "%",
      top: (100 * y) / H + "%",
      width: (100 * w) / W + "%",
      height: (100 * h) / H + "%",
    });
    let touch = false;
    button.onpointerenter = (e) => {
      touch = e.pointerType === "touch";
      if (!touch) show(button, region, true);
    };
    button.onpointerleave = (e) => {
      if (!touch && active === button && e.relatedTarget !== zoom) cleanup();
    };
    button.onfocus = () => {
      if (!touch && button.matches(":focus-visible")) show(button, region);
    };
    button.onblur = () => {
      if (active === button) cleanup();
    };
    button.onclick = (e) => {
      e.stopPropagation();
      if (active === button && (touch || e.detail === 0)) cleanup();
      else show(button, region);
    };
    panel.append(button);
  }
  return () => cleanup();
}

export default function mountSelfHaunted(root) {
  const gallery = document.createElement("div");
  root.append(gallery);
  const disposeGallery = mountGallery(gallery, [
    photo1,
    photo2,
    photo3,
    photo4,
    photo5,
    photo6,
  ]);
  const disposeTimeline = mountTimeline(gallery, timeline);
  return () => {
    disposeGallery();
    disposeTimeline();
  };
}
