function showPublicCalendar(address) {
  const calendar = document.getElementById("calendar");
  if (!address || !calendar) return;
  let url;
  try { url = new URL(address); } catch { return; }
  if (url.origin !== "https://calendar.google.com" || url.pathname !== "/calendar/embed" || !url.searchParams.get("src")) return;
  const link = document.createElement("a");
  link.className = "textlink";
  const publicUrl = new URL("https://calendar.google.com/calendar/embed");
  publicUrl.searchParams.set("src", url.searchParams.get("src"));
  publicUrl.searchParams.set("mode", "AGENDA");
  publicUrl.searchParams.set("hl", "tr");
  publicUrl.searchParams.set("ctz", "Europe/Istanbul");
  link.href = publicUrl.href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  const frame = document.createElement("iframe");
  frame.src = publicUrl.href;
  frame.title = "Karga İHA herkese açık etkinlikleri";
  frame.loading = "lazy";
  frame.referrerPolicy = "no-referrer";
  calendar.replaceChildren(frame, link);
  link.innerHTML = 'Herkese açık takım takvimini aç <svg class="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 18 18 6m-8 0h8v8"/></svg>';

}
showPublicCalendar(window.kargaTakvimAdresi);

const lightMotion = document.documentElement.classList.contains("motion-light");
if (!lightMotion && !matchMedia("(prefers-reduced-motion: reduce)").matches && window.Lenis) {
  new window.Lenis({
    autoRaf: true,
    smoothWheel: true,
    lerp: 0.09,
    wheelMultiplier: 0.9,
    respectReducedMotion: true,
    prevent: element => element.matches("select, textarea"),
    virtualScroll: ({ deltaX, deltaY, event }) =>
      !event.shiftKey && Math.abs(deltaY) >= Math.abs(deltaX)
  });
}

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
if (!lightMotion && !reducedMotion.matches && "IntersectionObserver" in window) {
  const played = new WeakSet();
  const reveals = new IntersectionObserver(entries => {
    let index = 0;
    for (const { target, isIntersecting, intersectionRatio } of entries) {
      if (!isIntersecting) {
        played.delete(target);
        continue;
      }
      if (intersectionRatio < .12 || played.has(target) || reducedMotion.matches) continue;
      played.add(target);
      const distance = target.matches("h2") ? 34 : 20;
      target.animate(
        [{ opacity: 0.8, translate: "0 " + distance + "px" }, { opacity: 1, translate: "0 0" }],
        { duration: 280, delay: Math.min(index++, 4) * 25, easing: "cubic-bezier(.2,.75,.25,1)", fill: "backwards" }
      );
    }
  }, { threshold: [0, .12] });

  const targets = "main section h2, .split p, .work-card, .explore-card, .project-photo, .project-copy, .split li:not(.workflow li), .person .bio, #mentor h3, footer .socials";
  document.querySelectorAll(targets).forEach(target => reveals.observe(target));
}

const progress = document.querySelector(".reading-progress");
const menuSections = Array.from(document.querySelectorAll('header nav a[href^="#"]'), link => ({
  link,
  section: document.getElementById(link.hash.slice(1))
})).filter(({ section }) => section);
let scrollFrame = 0;
let currentLink;
const workflow = document.querySelector(".workflow ol");
const workflowSteps = [...workflow.children];
const workflowSection = workflow.closest(".workflow");
const stickyWorkflow = matchMedia("(min-height: 540px) and (prefers-reduced-motion: no-preference)");
const verticalWorkflow = matchMedia("(max-width: 760px)");

function updateWorkflow() {
  const slides = !lightMotion && stickyWorkflow.matches;
  workflowSection.classList.toggle("workflow-sliding", slides);
  const focusLine = window.innerHeight * .65;
  let progress;
  let active;
  if (slides) {
    const bounds = workflowSection.getBoundingClientRect();
    const panel = workflowSection.firstElementChild;
    const stickyTop = parseFloat(getComputedStyle(panel).top);
    const travel = Math.max(1, bounds.height - panel.offsetHeight);
    progress = Math.min(1, Math.max(0, (stickyTop - bounds.top) / (travel * .82)));
    active = Math.round(progress * (workflowSteps.length - 1));
    workflow.style.setProperty("--workflow-shift", -progress * (workflowSteps.length - 1));
  } else {
    const bounds = workflow.getBoundingClientRect();
    progress = Math.min(1, Math.max(0, (focusLine - bounds.top) / Math.max(1, bounds.height)));
    active = verticalWorkflow.matches
      ? workflowSteps.findLastIndex(step => step.getBoundingClientRect().top <= focusLine)
      : Math.floor(progress * (workflowSteps.length - 1));
  }
  workflowSection.style.setProperty("--workflow-progress", progress);
  workflowSteps.forEach((step, index) => step.classList.toggle("is-current", index === active));
}

const siteHeader = document.querySelector("header");
const ivoryBands = [...document.querySelectorAll(".ivory-band")];

function updateScrollIndicators() {
  scrollFrame = 0;
  updateWorkflow();
  const height = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.setProperty("--reading-progress", height > 0 ? Math.min(1, Math.max(0, window.scrollY / height)) : 0);
  const headerEdge = siteHeader.offsetHeight;
  const onIvory = ivoryBands.some(band => {
    const { top, bottom } = band.getBoundingClientRect();
    const halfFade = parseFloat(getComputedStyle(band).paddingTop) / 2;
    return top + halfFade <= headerEdge && bottom - halfFade >= headerEdge;
  });
  siteHeader.classList.toggle("on-ivory", onIvory);
  const line = Math.max(window.innerHeight * .33, progress.getBoundingClientRect().bottom + 24);
  const visible = menuSections.findLast(({ section }) => section.getBoundingClientRect().top <= line)?.link;
  if (visible === currentLink) return;
  currentLink?.removeAttribute("aria-current");
  visible?.setAttribute("aria-current", "location");
  currentLink = visible;
}

function scheduleScrollIndicators() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollIndicators);
}

window.addEventListener("scroll", scheduleScrollIndicators, { passive: true });
window.addEventListener("resize", scheduleScrollIndicators);
stickyWorkflow.addEventListener("change", scheduleScrollIndicators);
scheduleScrollIndicators();

function playOpening() {
  const root = document.documentElement;
  if (!root.classList.contains("opening-pending")) return;
  if (reducedMotion.matches) {
    root.classList.remove("opening-pending");
    return;
  }
  try {
    sessionStorage.setItem("karga-dawn", "1");
  } catch {
    root.classList.remove("opening-pending");
    return;
  }

  const opening = document.createElement("div");
  opening.className = "flight-opening";
  const scene = document.createElement("div");
  scene.className = "flight-scene";
  scene.setAttribute("aria-hidden", "true");
  const mark = document.createElement("img");
  mark.src = "assets/karga-acik.webp";
  mark.alt = "";
  mark.width = 1192;
  mark.height = 525;
  const name = document.createElement("strong");
  name.textContent = "KARGA İHA";
  const motto = document.createElement("p");
  motto.textContent = document.querySelector(".hero h1").innerText.replace(/\s+/g, " ").trim();
  scene.append(mark, name, motto);
  const sky = document.createElement("div");
  sky.className = "flight-sky";
  opening.append(sky, scene);

  function close() {
    clearTimeout(timeout);
    observer.disconnect();
    window.removeEventListener("resize", alignMark);
    window.removeEventListener("scroll", close);
    reducedMotion.removeEventListener("change", close);
    root.classList.remove("opening-active");
    document.removeEventListener("keydown", onKeyDown);
    root.classList.remove("opening-pending");
    opening.remove();
  }
  function onKeyDown(event) {
    if (event.key === "Escape" || event.key === "Tab") close();
  }
  document.addEventListener("keydown", onKeyDown);
  mark.addEventListener("animationend", close);
  root.classList.add("opening-active");
  root.classList.remove("opening-pending");
  document.body.prepend(opening);

  const heroMark = document.querySelector(".hero .plate img");
  const observer = new ResizeObserver(alignMark);
  observer.observe(heroMark);
  observer.observe(scene);
  function alignMark() {
    const hero = heroMark.getBoundingClientRect();
    const box = scene.getBoundingClientRect();
    const style = getComputedStyle(mark);
    const width = parseFloat(style.width);
    const height = parseFloat(style.height);
    if (!width || !height) return;
    const x = hero.left + hero.width / 2 - box.left - box.width / 2;
    const y = hero.top + hero.height / 2 - box.top - height / 2;
    opening.style.setProperty("--mark-x", x + "px");
    opening.style.setProperty("--mark-y", y + "px");
    opening.style.setProperty("--mark-scale", hero.width / width);
  }
  alignMark();
  // Fonts can change the height of the slogan and move the hero emblem.
  document.fonts.ready.then(() => { if (opening.isConnected) alignMark(); });
  window.addEventListener("resize", alignMark);
  window.addEventListener("scroll", close, { passive:true });
  reducedMotion.addEventListener("change", close);
  const timeout = setTimeout(close, 3250);
}

playOpening();

const emblemStage = document.querySelector(".horizon .plate");
const emblemMotion = matchMedia("(prefers-reduced-motion: no-preference)");
if (emblemStage) {
  emblemStage.addEventListener("pointermove", event => {
    if (document.documentElement.classList.contains("opening-active") || lightMotion || !emblemMotion.matches || event.pointerType !== "mouse") return;
    const rect = emblemStage.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    emblemStage.style.setProperty("--emblem-x", x * 32 + "px");
    emblemStage.style.setProperty("--emblem-y", y * 22 + "px");
    emblemStage.style.setProperty("--emblem-angle", x * 9 + "deg");
    emblemStage.classList.add("tracking-emblem");
  });

  function resetEmblem() {
    emblemStage.classList.remove("tracking-emblem");
    for (const property of ["--emblem-x", "--emblem-y", "--emblem-angle"]) {
      emblemStage.style.removeProperty(property);
    }
  }
  emblemStage.addEventListener("pointerleave", resetEmblem);
  emblemStage.addEventListener("pointercancel", resetEmblem);
  emblemMotion.addEventListener("change", resetEmblem);
}
const toggle = document.querySelector(".toggle");
const navigation = document.getElementById("navigation");
function setMenu(open) {
  toggle.setAttribute("aria-expanded", String(open));
}
toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
document.addEventListener("click", event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener("focusin", event => {
  if (!navigation.contains(event.target) && event.target !== toggle) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    toggle.focus();
  }
});
matchMedia("(max-width: 1000px)").addEventListener("change", () => setMenu(false));
