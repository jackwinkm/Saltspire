const watch = document.querySelector("#watch");
const theater = document.querySelector("#theater");
const video = theater.querySelector("video");
const close = document.querySelector("#close");

watch.addEventListener("click", () => {
  theater.showModal();
  const playing = video.play();
  if (playing) playing.catch(() => video.pause());
});

function shut() {
  video.pause();
  if (theater.open) theater.close();
}

close.addEventListener("click", shut);
theater.addEventListener("cancel", (event) => {
  event.preventDefault();
  shut();
});
theater.addEventListener("close", () => {
  video.pause();
  watch.focus();
});

const places = [...document.querySelectorAll(".places button")];
const scene = document.querySelector("#scene");
const tip = document.querySelector("#tip");
const scenes = [
  {
    src: "reef.jpg",
    alt: "The moonlit coral and broken gaps of Moon Reef",
    tip: "Find the double jump on Moon Reef."
  },
  {
    src: "clock.jpg",
    alt: "The flooded clock tower of the Drowned Clock",
    tip: "Evade the Clockmaker's floor slam."
  },
  {
    src: "hook.jpg",
    alt: "The Tidewright beside its opening turbine",
    tip: "Jump on blue arrows, then press L when the Tidewright's turbine opens."
  }
];

function showPlace(index) {
  places.forEach((button, i) => {
    button.setAttribute("aria-pressed", String(i === index));
  });
  const place = scenes[index];
  scene.src = place.src;
  scene.alt = place.alt;
  tip.textContent = place.tip;
}

places.forEach((button) => {
  button.addEventListener("click", () => showPlace(Number(button.dataset.i)));
});
showPlace(0);

const sparks = document.querySelector(".sparks");
for (let i = 0; i < 26; i++) {
  const ember = document.createElement("i");
  ember.style.left = Math.random() * 100 + "%";
  ember.style.top = Math.random() * 100 + "%";
  ember.style.animationDelay = -Math.random() * 8 + "s";
  ember.setAttribute("aria-hidden", "true");
  sparks.append(ember);
}

const sky = document.querySelector(".sky");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let queued = false;

function drift() {
  queued = false;
  if (reduced.matches) {
    sky.style.removeProperty("--drift");
    return;
  }
  const offset = Math.min(window.scrollY * 0.14, 130);
  sky.style.setProperty("--drift", offset + "px");
}

window.addEventListener("scroll", () => {
  if (!queued) {
    queued = true;
    requestAnimationFrame(drift);
  }
}, { passive: true });
requestAnimationFrame(drift);

document.querySelector("#controls a.primary").setAttribute("download", "Saltspire.html");