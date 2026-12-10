const canvas = document.querySelector(".snowfall");
const context = canvas.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let flakes = [];
let animationFrame;

function createFlake(randomY = false) {
    const radius = Math.random() * 2.8 + 1;
    return {
        x: Math.random() * window.innerWidth,
        y: randomY ? Math.random() * window.innerHeight : -radius * 4,
        radius,
        speed: Math.random() * 1.1 + 0.45,
        drift: Math.random() * 0.55 - 0.275,
        phase: Math.random() * Math.PI * 2,
        opacity: Math.random() * 0.55 + 0.45
    };
}

function resizeCanvas() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * pixelRatio;
    canvas.height = window.innerHeight * pixelRatio;
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const count = Math.min(180, Math.max(45, Math.floor(window.innerWidth / 9)));
    flakes = Array.from({ length: count }, () => createFlake(true));
    updateAnimation();
}

function draw() {
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (const flake of flakes) {
        flake.y += flake.speed;
        flake.phase += 0.012;
        flake.x += flake.drift + Math.sin(flake.phase) * 0.28;

        if (flake.y > window.innerHeight + flake.radius * 4) {
            Object.assign(flake, createFlake());
        }
        if (flake.x > window.innerWidth + 10) flake.x = -10;
        if (flake.x < -10) flake.x = window.innerWidth + 10;

        context.beginPath();
        context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
        context.fill();
    }

    animationFrame = requestAnimationFrame(draw);
}

function updateAnimation() {
    cancelAnimationFrame(animationFrame);
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);

    if (reduceMotion.matches) {
        for (const flake of flakes) {
            context.beginPath();
            context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
            context.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
            context.fill();
        }
    } else {
        draw();
    }
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);
reduceMotion.addEventListener("change", updateAnimation);

const galleryTrack = document.querySelector(".hero-gallery-track");
if (galleryTrack && galleryTrack.firstElementChild) {
    const firstGallerySet = galleryTrack.firstElementChild;
    for (let index = 0; index < 2; index++) {
        const duplicate = firstGallerySet.cloneNode(true);
        duplicate.setAttribute("aria-hidden", "true");
        galleryTrack.appendChild(duplicate);
    }

    if (!reduceMotion.matches) {
        const animationDuration = 18000;
        let loopDistance = firstGallerySet.getBoundingClientRect().height;
        let offset = 0;
        let previousTime;

        const animateGallery = (time) => {
            if (previousTime === undefined) previousTime = time;

            const elapsed = Math.min(time - previousTime, 100);
            previousTime = time;
            loopDistance = galleryTrack.firstElementChild.getBoundingClientRect().height;
            offset -= elapsed * loopDistance / animationDuration;

            if (offset <= -loopDistance) {
                offset += loopDistance;
                galleryTrack.appendChild(galleryTrack.firstElementChild);
            }

            galleryTrack.style.transform = `translate3d(0, ${offset}px, 0)`;
            requestAnimationFrame(animateGallery);
        };

        requestAnimationFrame(animateGallery);
    }
}

const ribbons = document.querySelectorAll(".ribbon-item");
let selectedRibbon = ribbons[0];

function selectRibbon(ribbon) {
    if (selectedRibbon) {
        selectedRibbon.classList.remove("is-selected");
    }

    ribbon.classList.add("is-selected");
    selectedRibbon = ribbon;
}

ribbons.forEach((ribbon) => {
    ribbon.addEventListener("click", () => selectRibbon(ribbon));
});

const signup = document.querySelector(".signup");
const signupForm = document.querySelector(".signup-form");
if (signup && signupForm) {
    const startButton = signupForm.querySelector("button");
    const expandSignup = () => signup.classList.add("is-expanded");
    const collapseSignup = () => signup.classList.remove("is-expanded");

    signupForm.addEventListener("click", expandSignup);
    signupForm.addEventListener("focusin", expandSignup);
    signupForm.addEventListener("focusout", (event) => {
        if (!signupForm.contains(event.relatedTarget)) {
            collapseSignup();
        }
    });

    startButton?.addEventListener("click", () => {
        if (reduceMotion.matches) return;

        for (let index = 0; index < 8; index++) {
            const angle = (index / 8) * Math.PI * 2;
            const distance = 24 + Math.random() * 18;
            const star = document.createElement("span");
            star.className = "start-star";
            star.setAttribute("aria-hidden", "true");
            star.textContent = "✦";
            star.style.setProperty("--star-x", `${Math.cos(angle) * distance}px`);
            star.style.setProperty("--star-y", `${Math.sin(angle) * distance}px`);
            star.style.setProperty("--star-size", `${0.65 + Math.random() * 0.6}rem`);
            startButton.appendChild(star);
            star.addEventListener("animationend", () => star.remove(), { once: true });
        }
    });

    document.addEventListener("pointerdown", (event) => {
        if (!signupForm.contains(event.target)) {
            signupForm.querySelector(":focus")?.blur();
            collapseSignup();
        }
    });
}

AOS.init({
    once: true,
    disable: () => reduceMotion.matches
});
