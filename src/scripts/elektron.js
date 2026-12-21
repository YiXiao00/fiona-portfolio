import cover from "../assets/T (Elektron)/cover.jpg";
import concept from "../assets/T (Elektron)/concept.jpg";
import plan from "../assets/T (Elektron)/plan.jpg";
import build from "../assets/T (Elektron)/build.jpg";
import day from "../assets/T (Elektron)/day.jpg";
import night from "../assets/T (Elektron)/night.png";
import seating from "../assets/T (Elektron)/seating.png";
import assembly from "../assets/T (Elektron)/assembly.png";
import layout from "../assets/T (Elektron)/layout.png";
import "./elektron.css";

function createPlanViewer(page) {
  const dialog = document.createElement("dialog");
  dialog.className = "el-plan-viewer";
  dialog.setAttribute("aria-label", "Entrance circulation plan");
  dialog.innerHTML = `
    <div class="el-plan-tools">
      <button type="button" data-zoom="fit">Fit</button>
      <button type="button" data-zoom="out" aria-label="Zoom out">−</button>
      <output></output>
      <button type="button" data-zoom="in" aria-label="Zoom in">+</button>
      <button type="button" data-zoom="actual">100%</button>
      <button type="button" aria-label="Close">×</button>
    </div>
    <div class="el-plan-scroll" tabindex="0">
      <img alt="Entrance circulation plan" width="5236" height="1705" draggable="false">
    </div>`;
  page.append(dialog);
  const pane = dialog.querySelector(".el-plan-scroll");
  const image = pane.querySelector("img");
  image.src = layout;
  const full = Number(image.getAttribute("width"));
  function zoom(width, x = pane.clientWidth / 2, y = pane.clientHeight / 2) {
    const before = image.getBoundingClientRect();
    const rect = pane.getBoundingClientRect();
    const u = (rect.left + x - before.left) / before.width;
    const v = (rect.top + y - before.top) / before.height;
    const next = Math.round(Math.min(full, Math.max(pane.clientWidth, width)));
    image.style.width = next + "px";
    pane.scrollLeft = u * next - x;
    pane.scrollTop = v * image.offsetHeight - y;
    dialog.querySelector("output").value =
      Math.round((100 * next) / full) + "%";
    dialog.querySelector('[data-zoom="out"]').disabled =
      next <= pane.clientWidth;
    dialog.querySelector('[data-zoom="in"]').disabled = next >= full;
  }
  dialog.querySelector(".el-plan-tools").onclick = (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const action = button.dataset.zoom;
    if (!action) return dialog.close();
    zoom(
      {
        fit: pane.clientWidth,
        actual: full,
        in: image.width * 1.5,
        out: image.width / 1.5,
      }[action]
    );
  };
  dialog.onclick = (event) => {
    if (event.target === dialog) dialog.close();
  };
  let drag;
  pane.onpointerdown = (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    pane.setPointerCapture(event.pointerId);
    drag = {
      x: event.clientX,
      y: event.clientY,
      left: pane.scrollLeft,
      top: pane.scrollTop,
    };
  };
  pane.onpointermove = (event) => {
    if (!drag) return;
    pane.scrollLeft = drag.left + drag.x - event.clientX;
    pane.scrollTop = drag.top + drag.y - event.clientY;
  };
  pane.onlostpointercapture = () => {
    drag = null;
  };
  pane.ondblclick = (event) => {
    const rect = pane.getBoundingClientRect();
    zoom(
      image.width === full ? pane.clientWidth : full,
      event.clientX - rect.left,
      event.clientY - rect.top
    );
  };
  return () => {
    dialog.showModal();
    // Frame the labeled area first. Fit reveals the full margins and scale.
    zoom(pane.clientWidth * 1.48);
    pane.scrollLeft = image.width * 0.475 - pane.clientWidth / 2;
    pane.scrollTop = image.offsetHeight * 0.43 - pane.clientHeight / 2;
    pane.focus();
  };
}

export default function mountElektron(root) {
  const page = document.createElement("section");
  page.className = "el-story";
  page.innerHTML = `
  <img class="el-wide" alt="Ēlektron in the plaza at the Power Station of Art, Shanghai" width="2061" height="763">
  <figure class="el-board"><img width="2400" height="1350" alt="Design Concept — attraction, circulation and shared seating around artworks"></figure>
  <figure class="el-board"><img width="2400" height="1350" alt="Entrance Design — western light entrance and eastern sound entrance"></figure>
  <figure class="el-board"><img width="2400" height="1350" alt="Design Approach — authorized site adaptation of Taffy, material and fabrication coordination, and non-invasive installation"></figure>
  <button class="el-light" type="button" aria-label="Show night lighting" aria-pressed="false"><span></span><span class="el-night"></span></button>
  <div class="el-hint">Hover or tap for the night view</div>`;
  page.querySelector(".el-wide").src = cover;
  const boards = page.querySelectorAll(".el-board");
  boards.forEach(
    (board, i) => (board.firstElementChild.src = [concept, plan, build][i])
  );
  // Bounds from the original 960 x 540 sheet, including the dashed outlines.
  const regions = [
    [511, 49, 388, 167],
    [511, 241, 388, 123],
    [511, 389, 388, 118],
  ];
  for (const [x, y, w, h] of regions) {
    const target = document.createElement("span"),
      patch = document.createElement("span");
    target.className = "el-region";
    target.setAttribute("aria-hidden", "true");
    Object.assign(target.style, {
      left: (100 * x) / 960 + "%",
      top: (100 * y) / 540 + "%",
      width: (100 * w) / 960 + "%",
      height: (100 * h) / 540 + "%",
    });
    Object.assign(patch.style, {
      backgroundImage: 'url("' + build + '")',
      backgroundSize: 96000 / w + "% " + 54000 / h + "%",
      backgroundPosition:
        (100 * x) / (960 - w) + "% " + (100 * y) / (540 - h) + "%",
    });
    target.append(patch);

    boards[2].append(target);
  }
  // The site normally opens every clicked image. Keep this project on its own viewer.
  page.addEventListener("click", (event) => event.stopPropagation());
  const viewer = document.createElement("dialog"),
    crop = document.createElement("span"),
    close = document.createElement("button");
  viewer.className = "el-single";
  crop.className = "el-cropped";
  close.className = "el-close";
  close.type = "button";
  close.textContent = "×";
  close.setAttribute("aria-label", "Close");
  viewer.append(crop, close);
  page.append(viewer);
  viewer.onclick = () => viewer.close();
  function enlarge(src, x, y, w, h, label, W = 960, H = 540) {
    viewer.setAttribute("aria-label", label);
    const size = Math.min(1140, w * 3.2);
    Object.assign(crop.style, {
      width:
        "min(94vw," +
        (88 * w) / h +
        "vh," +
        (88 * w) / h +
        "dvh," +
        size +
        "px)",
      aspectRatio: w + "/" + h,
      backgroundImage: 'url("' + src + '")',
      backgroundSize: (100 * W) / w + "% " + (100 * H) / h + "%",
      backgroundPosition:
        (w === W ? 0 : (100 * x) / (W - w)) +
        "% " +
        (h === H ? 0 : (100 * y) / (H - h)) +
        "%",
      mixBlendMode: src === cover ? "normal" : "multiply",
    });
    viewer.showModal();
  }
  const hero = page.querySelector(".el-wide");
  hero.tabIndex = 0;
  hero.setAttribute("role", "button");
  hero.onclick = () => enlarge(cover, 0, 0, 2061, 763, hero.alt, 2061, 763);
  hero.onkeydown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      hero.click();
    }
  };
  // The drawings occupy only part of each board. Keep the surrounding annotations.
  const drawings = [
    [0, 583, 64, 265, 359, "Artwork and seating studies", seating, 2720, 3681],
    [2, 219, 63, 183, 245, "Exploded assembly drawing", assembly, 3077, 4131],
    [1, 0, 82, 960, 313, "Entrance circulation plan", layout, 5236, 1705],
  ];
  // Follow the space between the original route arrows, photos and compass.
  const planOutline = [
    [130, 115],
    [560, 115],
    [560, 230],
    [635, 230],
    [635, 134],
    [787, 134],
    [787, 249],
    [725, 289],
    [678, 257],
    [640, 239],
    [547, 237],
    [495, 243],
    [495, 265],
    [565, 265],
    [565, 310],
    [226, 310],
    [226, 265],
    [136, 265],
  ];
  for (const [i, x, y, w, h, label, src, width, height] of drawings) {
    const hit = document.createElement("button");
    hit.className = "el-hit";
    hit.type = "button";
    hit.setAttribute("aria-label", "Enlarge " + label);
    Object.assign(hit.style, {
      left: (100 * x) / 960 + "%",
      top: (100 * y) / 540 + "%",
      width: (100 * w) / 960 + "%",
      height: (100 * h) / 540 + "%",
      background: 'white url("' + src + '") center / contain no-repeat',
      boxShadow: src === layout ? "none" : "0 0 0 2px white",
    });
    if (src === layout) {
      const original = document.createElement("img");
      original.src = layout;
      original.alt = "";
      hit.style.background = "white";
      hit.append(original);
      const points = planOutline.map(
        ([px, py]) => (100 * (px - x)) / w + "% " + (100 * (py - y)) / h + "%"
      );
      hit.style.clipPath = "polygon(" + points.join(",") + ")";
    }
    hit.onclick =
      src === layout
        ? createPlanViewer(page)
        : () => enlarge(src, 0, 0, width, height, label, width, height);
    boards[i].append(hit);
  }
  const parts = [
    [0, 89, 99, 355, 274, "Concept sketch"],
    [1, 39, 290, 92, 67, "Light at the west entrance"],
    [1, 865, 269, 62, 88, "Wind chimes at the east entrance"],
    [2, 71, 94, 141, 145, "Galvanized steel samples"],
    [2, 51, 339, 359, 179, "Connections between units"],
  ];
  for (const [i, x, y, w, h, label] of parts) {
    const hit = document.createElement("button");
    hit.className = "el-hit";
    hit.type = "button";
    hit.setAttribute("aria-label", "Enlarge " + label);
    Object.assign(hit.style, {
      left: (100 * x) / 960 + "%",
      top: (100 * y) / 540 + "%",
      width: (100 * w) / 960 + "%",
      height: (100 * h) / 540 + "%",
    });
    hit.onclick = () => enlarge([concept, plan, build][i], x, y, w, h, label);
    boards[i].append(hit);
  }
  const button = page.querySelector(".el-light");
  button.firstElementChild.style.backgroundImage = 'url("' + day + '")';
  button.lastElementChild.style.backgroundImage = 'url("' + night + '")';
  const show = (nightMode) =>
    button.setAttribute("aria-pressed", String(nightMode));
  let mouse = false;
  button.onpointerenter = (e) => {
    mouse = e.pointerType === "mouse";
    if (mouse) show(true);
  };
  button.onpointerleave = (e) => {
    if (e.pointerType === "mouse") {
      mouse = false;
      show(false);
    }
  };
  button.onclick = (e) => {
    if (!mouse || e.detail === 0)
      show(button.getAttribute("aria-pressed") !== "true");
  };
  root.append(page);
  return () => {
    viewer.close();
    page.remove();
  };
}
