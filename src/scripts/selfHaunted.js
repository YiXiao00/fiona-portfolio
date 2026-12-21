import mountGallery from "./photoGallery";
import photo1 from "../assets/S (Self-Haunted)/1.jpg";
import photo2 from "../assets/S (Self-Haunted)/2.jpg";
import photo3 from "../assets/S (Self-Haunted)/3.jpg";
import photo4 from "../assets/S (Self-Haunted)/4.jpg";
import photo5 from "../assets/S (Self-Haunted)/5.jpg";
import photo6 from "../assets/S (Self-Haunted)/6.jpg";
import timeline from "../assets/S (Self-Haunted)/timeline.jpg";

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
  ], "Self-Haunted");
  const disposeTimeline = mountTimeline(gallery, timeline);
  return () => {
    disposeGallery();
    disposeTimeline();
  };
}
