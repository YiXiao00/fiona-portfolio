export default function setupProjectIndex(renderProject, closeLightbox) {
  const index = document.getElementById("projectIndex");
  const overview = document.getElementById("categoryOverview");
  const panel = document.getElementById("columnImagesBody");
  const detail = document.getElementById("projectDetail");
  const trail = document.getElementById("galleryTrail");
  const crumb = document.getElementById("categoryCrumb");
  const categories = new Map();
  const projects = new Map();

  // Each gallery supplies the directory entries and its own overview cover.
  for (const gallery of panel.querySelectorAll(".project-gallery")) {
    const name = gallery.getAttribute("aria-label");
    const href = `#category=${gallery.id}`;
    const group = document.createElement("div");
    group.className = "category-group";
    const heading = document.createElement("h3");
    heading.className = "category-title";
    const categoryLink = document.createElement("a");
    categoryLink.textContent = name;
    categoryLink.href = href;
    const list = document.createElement("ul");
    list.id = `index-${gallery.id}`;
    list.className = "project-list";
    categoryLink.setAttribute("aria-controls", list.id);
    const category = { name, href, gallery, categoryLink, list };
    categories.set(gallery.id, category);

    for (const card of gallery.querySelectorAll(".image-item")) {
      const title = card.querySelector(".cover-title").textContent;
      const link = document.createElement("a");
      link.className = "project-link";
      link.href = card.getAttribute("href");
      link.textContent = title;
      const item = document.createElement("li");
      item.append(link);
      list.append(item);
      projects.set(card.dataset.project, { category, link, title });
      for (const [source, target] of [[card, link], [link, card]]) {
        source.addEventListener("mouseenter", () => target.classList.add("is-hovered"));
        source.addEventListener("mouseleave", () => target.classList.remove("is-hovered"));
      }

      if (card.hasAttribute("data-featured")) {
        const cover = document.createElement("a");
        cover.href = href;
        cover.className = "image-item category-cover";
        const image = card.querySelector("img").cloneNode();
        image.loading = "eager";
        const label = document.createElement("span");
        label.className = "cover-title";
        label.textContent = name;
        const credit = document.createElement("span");
        credit.className = "cover-credit";
        credit.textContent = title;
        cover.append(image, label, credit);
        overview.append(cover);
      }
    }
    const count = document.createElement("span");
    count.className = "category-count";
    count.textContent = list.children.length;
    count.setAttribute("aria-hidden", "true");
    categoryLink.append(count);
    heading.append(categoryLink);
    group.append(heading, list);
    index.append(group);
  }

  let disposeProject;
  function showRoute(initial = false) {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const key = params.get("project");
    const project = projects.get(key);
    const category = project?.category || categories.get(params.get("category"));
    const home = !category;
    closeLightbox();
    document.body.classList.toggle("page-is-home", home);
    document.body.classList.toggle("project-is-open", Boolean(project));
    overview.hidden = !home;
    detail.classList.toggle("d-none", !project);
    trail.hidden = home;
    for (const entry of categories.values()) {
      const selected = entry === category;
      entry.list.hidden = !selected;
      entry.gallery.hidden = !selected || Boolean(project);
      entry.categoryLink.setAttribute("aria-expanded", String(selected));
      // From detail the category leads back to its covers. From the category it collapses.
      entry.categoryLink.href = selected && !project ? "#top" : entry.href;
    }
    for (const entry of projects.values()) {
      entry.link.classList.remove("is-hovered");
      if (entry === project) entry.link.setAttribute("aria-current", "page");
      else entry.link.removeAttribute("aria-current");
    }
    if (category) {
      crumb.textContent = category.name;
      if (project) {
        crumb.href = category.href;
        crumb.removeAttribute("aria-current");
      } else {
        crumb.removeAttribute("href");
        crumb.setAttribute("aria-current", "page");
      }
    }
    disposeProject?.();
    disposeProject = project ? renderProject(key) : undefined;
    panel.setAttribute("aria-label", project?.title || category?.name || "Project categories");
    panel.scrollTop = 0;
    detail.scrollTop = 0;
    const mobile = window.matchMedia("(max-width: 768px)").matches;
    if (!initial && (!index.contains(document.activeElement) || mobile)) {
      panel.focus({ preventScroll: true });
    }
    if (mobile && !home) panel.scrollIntoView({ block: "start" });
    if (!initial && home) window.scrollTo(0, 0);
  }

  window.addEventListener("hashchange", () => showRoute());
  showRoute(true);
}
