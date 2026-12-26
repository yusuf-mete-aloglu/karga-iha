const people = document.querySelector(".people");
const track = document.querySelector(".people-track");
const cards = Array.from(track.children);
const pairCount = cards.length / 2;
let animation;
let copies = [];
let destinationPair;

function pairOffset(index) {
  return cards[index * 2].offsetLeft - cards[0].offsetLeft;
}

function finishSlide() {
  if (!animation) return;
  animation.cancel();
  animation = undefined;
  copies.forEach(card => card.remove());
  copies = [];
  people.scrollLeft = pairOffset(destinationPair);
  people.classList.remove("sliding");
}

function movePair(direction) {
  if (animation || pairCount < 2) return;
  const step = pairOffset(1);
  const currentPair = Math.round(people.scrollLeft / step);
  const nextPair = currentPair + direction;
  destinationPair = (nextPair + pairCount) % pairCount;
  let from = people.scrollLeft;
  let to = pairOffset(destinationPair);

  people.classList.add("sliding");
  if (nextPair !== destinationPair) {
    const index = destinationPair * 2;
    copies = cards.slice(index, index + 2).map(card => {
      const copy = card.cloneNode(true);
      copy.inert = true;
      copy.setAttribute("aria-hidden", "true");
      return copy;
    });
    if (direction > 0) {
      track.append(...copies);
      to = step * pairCount;
    } else {
      track.prepend(...copies);
      from += step;
      people.scrollLeft = from;
      to = 0;
    }
  }

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  animation = track.animate(
    [{ transform: "translateX(0px)" }, { transform: `translateX(${people.scrollLeft - to}px)` }],
    { duration: reducedMotion || document.documentElement.classList.contains("motion-light") ? 0 : 380, easing: "cubic-bezier(.45, 0, .25, 1)", fill: "forwards" }
  );
  animation.onfinish = finishSlide;
}

people.addEventListener("pointerdown", finishSlide);
window.addEventListener("resize", finishSlide);
document.querySelector("#back").onclick = () => movePair(-1);
document.querySelector("#next").onclick = () => movePair(1);

const languageLink = document.querySelector(".lang-switch");
languageLink.addEventListener("click", () => {
  const section = [...document.querySelectorAll("main section[id]")].reverse().find(el => el.getBoundingClientRect().top <= 100);
  languageLink.hash = section?.id || "ust";
});
