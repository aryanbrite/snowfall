const canvas = document.querySelector(".snowfall");
const context = canvas.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const secondCharacterImage = "https://cdn.hackclub.com/01a25fe6-210b-7e67-b13f-df473f55b937/Untitled%20Design%20-%202026-12-10T175037.648.png";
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

function burstStars(container) {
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
        container.appendChild(star);
        star.addEventListener("animationend", () => star.remove(), { once: true });
    }
}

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
    const emailInput = signupForm.querySelector("#signup-email");
    let typewriterAudio;
    let typewriterAudioFailed = false;
    const expandSignup = () => signup.classList.add("is-expanded");
    const collapseSignup = () => signup.classList.remove("is-expanded");

    emailInput?.addEventListener("focus", () => {
        if (typewriterAudio || typewriterAudioFailed) return;

        typewriterAudio = new Audio("https://assets.mixkit.co/active_storage/sfx/1125/1125-preview.mp3");
        typewriterAudio.preload = "auto";
        typewriterAudio.addEventListener("error", () => {
            typewriterAudioFailed = true;
        }, { once: true });
        typewriterAudio.load();
    }, { once: true });

    emailInput?.addEventListener("input", () => {
        if (!typewriterAudio || typewriterAudioFailed || typewriterAudio.error) return;

        const keySound = typewriterAudio.cloneNode(true);
        keySound.volume = 0.18;
        keySound.playbackRate = 0.95 + Math.random() * 0.1;
        keySound.play().catch(() => {});
    });

    signupForm.addEventListener("click", expandSignup);
    signupForm.addEventListener("focusin", expandSignup);
    signupForm.addEventListener("focusout", (event) => {
        if (!signupForm.contains(event.relatedTarget)) {
            collapseSignup();
        }
    });

    startButton?.addEventListener("click", () => {
        if (reduceMotion.matches) return;
        startButton.classList.remove("is-bouncing");
        void startButton.offsetWidth;
        startButton.classList.add("is-bouncing");
        burstStars(startButton);
    });

    const startScreenExit = () => {
        if (document.body.classList.contains("is-clearing") || document.body.classList.contains("is-cleared")) return;

        const exitMusic = new Audio("https://cdn.hackclub.com/01a260c8-66c0-7a76-96a1-df03d36af4b5/viacheslavstarostin-jingle-bells-645440.mp3");
        exitMusic.preload = "auto";
        exitMusic.volume = 0;
        exitMusic.addEventListener("error", () => {
            console.error("Failed to load the screen-exit music.", exitMusic.error);
        }, { once: true });

        const popTargets = [...document.querySelectorAll(
            ".snowfall, .logo, .hero-gallery-tile, .hero h1, .signup-entry, .hero-divider, .pmq__title, .pmq__emblem, .pmq__card, .faq-section > h1, .ribbon-item"
        )].filter((element) => {
            const rect = element.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0 || rect.bottom <= 0 || rect.right <= 0 || rect.top >= window.innerHeight || rect.left >= window.innerWidth) {
                return false;
            }

            for (let ancestor = element; ancestor; ancestor = ancestor.parentElement) {
                const style = window.getComputedStyle(ancestor);
                if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) {
                    return false;
                }
            }

            return true;
        });
        const completeScreenExit = () => {
            document.documentElement.classList.remove("is-clearing");
            document.body.classList.remove("is-clearing");
            window.scrollTo(0, 0);
            document.documentElement.classList.add("is-cleared");
            document.body.classList.add("is-cleared");

            exitMusic.play().then(() => {
                const characterImage = document.querySelector(".feed-character .bottom-left-art");
                const feedCompanion = document.querySelector(".feed-companion");
                if (characterImage) characterImage.src = secondCharacterImage;
                const danceCharacter = feedCompanion?.querySelector(".feed-character");
                if (!reduceMotion.matches && feedCompanion && danceCharacter) {
                    const dancePatterns = [
                        { heights: [24, 12, 5], offsets: [0, 0, 0] },
                        { heights: [20, 10, 4], offsets: [0.75, -0.4, 0.7] },
                        { heights: [27, 13, 6], offsets: [-0.6, 0.8, -0.4] },
                        { heights: [22, 15, 4], offsets: [0.35, 1, -0.65] }
                    ];
                    const bounceNames = ["one", "two", "three"];
                    const spinStyles = ["none", "z", "y"];
                    const danceProperties = [
                        "--bounce-one-height",
                        "--bounce-two-height",
                        "--bounce-three-height",
                        "--bounce-one-x",
                        "--bounce-two-x",
                        "--bounce-three-x"
                    ];
                    const randomizeDance = () => {
                        const pattern = dancePatterns[Math.floor(Math.random() * dancePatterns.length)];
                        const drift = Math.min(window.innerWidth * 0.04, 32);

                        pattern.heights.forEach((height, index) => {
                            const bounceName = bounceNames[index];
                            feedCompanion.style.setProperty(`--bounce-${bounceName}-height`, `-${height}vh`);
                            feedCompanion.style.setProperty(`--bounce-${bounceName}-x`, `${pattern.offsets[index] * drift}px`);
                        });
                        feedCompanion.dataset.spin = spinStyles[Math.floor(Math.random() * spinStyles.length)];
                    };
                    const onDanceIteration = (event) => {
                        if (event.animationName === "feed-character-gravity-bounce") {
                            randomizeDance();
                        }
                    };
                    const stopDancing = () => {
                        feedCompanion.classList.remove("is-dancing");
                        feedCompanion.removeAttribute("data-spin");
                        danceCharacter.removeEventListener("animationiteration", onDanceIteration);
                        danceProperties.forEach((property) => feedCompanion.style.removeProperty(property));
                    };

                    randomizeDance();
                    danceCharacter.addEventListener("animationiteration", onDanceIteration);
                    feedCompanion.classList.add("is-dancing");
                    exitMusic.addEventListener("ended", stopDancing, { once: true });
                }

                const fadeStartedAt = performance.now();
                const fadeIn = (time) => {
                    const progress = Math.min((time - fadeStartedAt) / 12000, 1);
                    exitMusic.volume = progress * 0.5;
                    if (progress < 1 && !exitMusic.paused) {
                        window.requestAnimationFrame(fadeIn);
                    }
                };
                window.requestAnimationFrame(fadeIn);
            }).catch((error) => {
                console.error("Unable to play the screen-exit music.", error);
            });

            const logo = popTargets.find((element) => element.matches(".logo"));
            if (logo && logo.classList.contains("screen-pop-out")) {
                window.setTimeout(() => {
                    logo.classList.remove("screen-pop-out");
                    logo.classList.add("logo-return");
                }, 1500);
            }
        };

        document.documentElement.classList.add("is-clearing");
        document.body.classList.add("is-clearing");

        if (reduceMotion.matches || !popTargets.length) {
            completeScreenExit();
            return;
        }

        const popInterval = 100;
        const popDuration = 260;
        popTargets.forEach((element, index) => {
            window.setTimeout(() => {
                element.classList.add("screen-pop-out");
                window.HourAOS.play(3);
            }, index * popInterval);
        });

        window.setTimeout(
            completeScreenExit,
            (popTargets.length - 1) * popInterval + popDuration
        );
    };

    startButton?.addEventListener("click", startScreenExit);

    startButton?.addEventListener("animationend", (event) => {
        if (event.animationName === "start-button-bounce") {
            startButton.classList.remove("is-bouncing");
        }
    });

    document.addEventListener("pointerdown", (event) => {
        if (!signupForm.contains(event.target)) {
            signupForm.querySelector(":focus")?.blur();
            collapseSignup();
        }
    });
}

const feedMessage = document.querySelector(".feed-message");
const feedMessageText = feedMessage?.querySelector(".feed-message-text");
if (feedMessage && feedMessageText) {
    const promptText = "click to feed me";
    const thankYouText = "thankyou ! ill see you inside.";
    const feedCharacter = document.querySelector(".feed-character");
    const feedCompanion = document.querySelector(".feed-companion");
    let promptDelayElapsed = false;
    let promptVisible = false;
    let typingStarted = false;
    let typingFinished = false;
    let thankYouTyping = false;
    let character = 0;
    let thankYouCharacter = 0;
    let typingTimer;
    let talkingAudio;
    let talkingAudioFailed = false;
    let audioPausedForVisibility = false;
    let thankYouTimer;
    let hideMessageTimer;

    const prepareTalkingAudio = () => {
        if (talkingAudio || talkingAudioFailed) return;

        talkingAudio = new Audio("https://cdn.hackclub.com/01a25fe1-80c3-73af-ae5c-c08cd77ea356/Fast%20Talking%20Sound%20Effect%20For%20Funny%20Videos.mp3");
        talkingAudio.preload = "auto";
        talkingAudio.volume = 0.85;
        talkingAudio.addEventListener("error", () => {
            talkingAudioFailed = true;
        }, { once: true });
        talkingAudio.load();
    };

    const playTalkingAudio = () => {
        if (document.hidden || !talkingAudio || talkingAudioFailed) return;
        talkingAudio.play().catch(() => {});
    };

    const typeNextCharacter = () => {
        if (document.hidden || !typingStarted || typingFinished) return;
        if (character >= promptText.length) {
            typingFinished = true;
            feedMessage.classList.remove("is-typing");
            talkingAudio?.pause();
            audioPausedForVisibility = false;
            return;
        }

        feedMessageText.textContent += promptText[character];
        character += 1;
        typingTimer = window.setTimeout(typeNextCharacter, 68);
    };

    const typeThankYouCharacter = () => {
        if (document.hidden || !thankYouTyping) return;
        if (thankYouCharacter >= thankYouText.length) {
            thankYouTyping = false;
            feedMessage.classList.remove("is-typing");
            talkingAudio?.pause();
            audioPausedForVisibility = false;
            return;
        }

        feedMessageText.textContent += thankYouText[thankYouCharacter];
        thankYouCharacter += 1;
        typingTimer = window.setTimeout(typeThankYouCharacter, 68);
    };

    const beginTyping = () => {
        if (document.hidden || typingStarted || typingFinished) return;
        typingStarted = true;
        feedMessage.classList.add("is-typing");
        playTalkingAudio();
        typeNextCharacter();
    };

    const showFeedMessage = () => {
        if (document.hidden || promptVisible) return;
        promptVisible = true;
        prepareTalkingAudio();
        feedMessage.classList.add("is-visible");
        if (reduceMotion.matches) {
            feedMessageText.textContent = promptText;
            typingFinished = true;
        } else {
            typingTimer = window.setTimeout(beginTyping, 420);
        }
    };

    feedCharacter?.addEventListener("click", () => {
        window.clearTimeout(typingTimer);
        window.clearTimeout(thankYouTimer);
        window.clearTimeout(hideMessageTimer);
        promptVisible = true;
        typingFinished = true;
        thankYouTyping = !reduceMotion.matches;
        thankYouCharacter = 0;
        feedMessage.classList.remove("is-typing", "is-leaving");
        feedMessage.classList.add("is-visible");
        feedMessageText.textContent = "";
        audioPausedForVisibility = false;

        const characterImage = feedCharacter.querySelector(".bottom-left-art");
        characterImage.src = secondCharacterImage;
        if (!reduceMotion.matches && feedCompanion) burstStars(feedCompanion);

        if (reduceMotion.matches) {
            feedMessageText.textContent = thankYouText;
            talkingAudio?.pause();
        } else {
            feedMessage.classList.add("is-typing");
            prepareTalkingAudio();
            playTalkingAudio();
            typeThankYouCharacter();
        }

        thankYouTimer = window.setTimeout(() => {
            feedMessage.classList.add("is-leaving");
            hideMessageTimer = window.setTimeout(() => {
                feedMessage.classList.remove("is-visible", "is-leaving");
            }, 400);
        }, 5000);
    });

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            window.clearTimeout(typingTimer);
            if (talkingAudio && ((typingStarted && !typingFinished) || thankYouTyping)) {
                audioPausedForVisibility = !talkingAudio.ended;
                talkingAudio.pause();
            }
            return;
        }

        if (promptDelayElapsed && !promptVisible) {
            showFeedMessage();
        } else if (thankYouTyping) {
            if (audioPausedForVisibility) {
                audioPausedForVisibility = false;
                playTalkingAudio();
            }
            typeThankYouCharacter();
        } else if (promptVisible && !typingFinished) {
            if (!typingStarted) {
                beginTyping();
            } else {
                if (audioPausedForVisibility && talkingAudio) {
                    audioPausedForVisibility = false;
                    playTalkingAudio();
                }
                typeNextCharacter();
            }
        }
    });

    const showAfterLoad = () => {
        window.setTimeout(() => {
            promptDelayElapsed = true;
            showFeedMessage();
        }, 8000);
    };
    if (document.readyState === "complete") {
        showAfterLoad();
    } else {
        window.addEventListener("load", showAfterLoad, { once: true });
    }
}

const pmqAnimatedTexts = [...document.querySelectorAll(".pmq__animated-text")];
pmqAnimatedTexts.forEach((textElement) => {
    const segments = textElement.textContent.split(/(\s+)/).filter(Boolean);
    const baseDelay = Number(textElement.dataset.animateDelay) || 0;
    const staggerDelay = 300 / segments.length;

    textElement.replaceChildren(...segments.map((segment, index) => {
        const span = document.createElement("span");
        span.className = "pmq__text-segment";
        span.textContent = segment;
        span.style.transitionDelay = `${baseDelay + index * staggerDelay}ms`;
        return span;
    }));
    textElement.classList.add("is-ready");
});

if (pmqAnimatedTexts.length) {
    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
        pmqAnimatedTexts.forEach((textElement) => textElement.classList.add("is-visible"));
    } else {
        const pmqTextObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                entry.target.classList.toggle("is-visible", entry.isIntersecting);
            });
        }, { threshold: 0.2 });

        pmqAnimatedTexts.forEach((textElement) => pmqTextObserver.observe(textElement));
    }
}

AOS.init({
    once: true,
    disable: () => reduceMotion.matches
});
