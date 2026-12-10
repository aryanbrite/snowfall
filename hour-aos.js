/* <button class="hour-aos-1">Play</button> | <div data-hour-aos="2">Card</div> */
const soundURLs = {
    1: "https://cdn.hackclub.com/01a25771-3a42-7c6b-84ac-1b7d0ebcda99/1-answer_hover.ogg",
    2: "https://cdn.hackclub.com/01a25771-4e22-7ada-a07d-3e8c0605a154/2-play_button_hover.ogg",
    3: "https://cdn.hackclub.com/01a25771-61eb-71c3-9982-5edc424f67b6/3-quiz_logo_hover.ogg",
    4: "https://www.caffe.design/quizzone/sfx/answer_pick.ogg",
    5: "https://www.caffe.design/quizzone/sfx/answer_correct.ogg",
    6: "https://www.caffe.design/quizzone/sfx/answer_wrong.ogg",
    7: "https://www.caffe.design/quizzone/sfx/click_cloud.ogg",
    8: "https://www.caffe.design/quizzone/sfx/click_pop.ogg",
    9: "https://www.caffe.design/quizzone/sfx/click_star.ogg",
    10: "https://www.caffe.design/quizzone/sfx/level_up.ogg",
    11: "https://www.caffe.design/quizzone/sfx/modal_open.ogg",
    12: "https://www.caffe.design/quizzone/sfx/modal_close.ogg",
    13: "https://www.caffe.design/quizzone/sfx/page_switch.ogg",
    14: "https://www.caffe.design/quizzone/sfx/quiz_pick.ogg",
    15: "https://www.caffe.design/quizzone/sfx/quiz_completed.ogg",
    16: "https://www.caffe.design/quizzone/sfx/start_quiz.ogg"
};
const sounds = new Map(), failed = new Set(), active = new Set();
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)"), noHover = window.matchMedia("(hover: none)");
let initialized = false, muted = false;
function initialize() {
    if (initialized) return;
    initialized = true;
    Object.entries(soundURLs).forEach(([n, url]) => {
        const audio = new Audio(); audio.preload = "auto"; audio.src = url;
        audio.addEventListener("error", () => failed.add(Number(n)), { once: true });
        sounds.set(Number(n), audio);
    });
}
function findElement(target) {
    const selector = "[data-hour-aos], [class*='hour-aos-']";
    const start = target instanceof Element ? target : target?.parentElement;
    for (let element = start?.closest(selector); element; element = element.parentElement?.closest(selector)) {
        if (element.hasAttribute("data-hour-aos") || [...element.classList].some(name => /^hour-aos-\d+$/.test(name))) return element;
    }
    return null;
}
function soundNumber(element) {
    const value = element.hasAttribute("data-hour-aos") ? element.getAttribute("data-hour-aos") : [...element.classList].find(name => /^hour-aos-\d+$/.test(name))?.slice(9);
    const number = Number(value); return soundURLs[number] ? number : null;
}
function volumeFor(element) {
    const raw = element.getAttribute("data-hour-aos-volume"), value = Number(raw);
    return raw !== null && Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0.5;
}
function playSound(number, volume = 0.5) {
    const source = sounds.get(number);
    if (!initialized || muted || reducedMotion.matches || failed.has(number) || !source || source.error) return;
    const audio = source.cloneNode(true);
    audio.volume = volume; audio.playbackRate = 0.95 + Math.random() * 0.1;
    active.add(audio);
    audio.addEventListener("ended", () => active.delete(audio), { once: true });
    audio.addEventListener("error", () => { failed.add(number); active.delete(audio); }, { once: true });
    audio.play().catch(() => active.delete(audio));
}
document.addEventListener("click", event => {
    initialize();
    const element = findElement(event.target);
    if (element?.getAttribute("data-hour-aos-on") !== "click") return;
    const number = soundNumber(element); if (number !== null) playSound(number, volumeFor(element));
}, true);
document.addEventListener("mouseover", event => {
    if (!initialized || noHover.matches) return;
    const element = findElement(event.target);
    if (!element || (event.relatedTarget instanceof Node && element.contains(event.relatedTarget))) return;
    const hoverClass = [...element.classList].find(name => /^hour-aos-\d+$/.test(name));
    if (element.getAttribute("data-hour-aos-on") === "click" && !hoverClass) return;
    const number = hoverClass ? Number(hoverClass.slice(9)) : soundNumber(element);
    if (number !== null && soundURLs[number]) playSound(number, volumeFor(element));
});
document.addEventListener("touchstart", initialize, { once: true, passive: true, capture: true });
document.addEventListener("keydown", initialize, { once: true, capture: true });
window.HourAOS = {
    mute() { muted = true; active.forEach(audio => audio.muted = true); },
    unmute() { muted = false; active.forEach(audio => audio.muted = false); },
    play(number) { playSound(Number(number)); }
};
