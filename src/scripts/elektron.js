import cover from "../assets/T (Elektron)/cover.jpg";
import concept from "../assets/T (Elektron)/concept.jpg";
import plan from "../assets/T (Elektron)/plan.jpg";
import build from "../assets/T (Elektron)/build.jpg";
import day from "../assets/T (Elektron)/day.jpg";
import night from "../assets/T (Elektron)/night.jpg";
import "./elektron.css";

export default function mountElektron(root) {
  const page = document.createElement("section");
  page.className = "el-story";
  page.innerHTML = `
  <img class="el-wide" alt="Ēlektron in the plaza at the Power Station of Art, Shanghai" width="2398" height="952">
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
  function enlarge(src, x, y, w, h, label, W = 960, H = 540, mask = "none") {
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
      clipPath: mask,
    });
    viewer.showModal();
  }
  const hero = page.querySelector(".el-wide");
  hero.tabIndex = 0;
  hero.setAttribute("role", "button");
  hero.onclick = () => enlarge(cover, 0, 0, 2398, 952, hero.alt, 2398, 952);
  hero.onkeydown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      hero.click();
    }
  };
  const parts = [
    [0, 89, 99, 355, 274, "Concept sketch"],
    [
      1,
      65,
      96,
      793,
      220,
      "Entrance circulation plan",
      "polygon(0 0,100% 0,100% 100%,10% 100%,10% 86%,0 86%)",
    ],
    [1, 39, 290, 92, 67, "Light at the west entrance"],
    [1, 865, 269, 62, 88, "Wind chimes at the east entrance"],
    [2, 71, 94, 141, 145, "Galvanized steel samples"],
    [2, 214, 63, 194, 251, "Exploded assembly drawing"],
    [2, 51, 339, 359, 179, "Connections between units"],
  ];
  for (const [i, x, y, w, h, label, mask] of parts) {
    const hit = document.createElement("button");
    hit.className = "el-hit";
    hit.type = "button";
    hit.setAttribute("aria-label", "Enlarge " + label);
    Object.assign(hit.style, {
      left: (100 * x) / 960 + "%",
      top: (100 * y) / 540 + "%",
      width: (100 * w) / 960 + "%",
      height: (100 * h) / 540 + "%",
      clipPath: mask || "none",
    });
    hit.onclick = () =>
      enlarge([concept, plan, build][i], x, y, w, h, label, 960, 540, mask);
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
