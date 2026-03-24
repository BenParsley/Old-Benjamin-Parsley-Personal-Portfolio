window.addEventListener("DOMContentLoaded", () => {
	document.body.classList.add("hero-ready");

	const clamp = (value, min, max) => {
		return Math.max(min, Math.min(max, value));
	};

	const parseTimeToMs = (value) => {
		if (typeof value !== "string") {
			return 0;
		}

		const trimmed = value.trim();
		if (trimmed.endsWith("ms")) {
			return Number.parseFloat(trimmed);
		}

		if (trimmed.endsWith("s")) {
			return Number.parseFloat(trimmed) * 1000;
		}

		return Number.parseFloat(trimmed) || 0;
	};

	const getRootToken = (name, fallback = "") => {
		const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
		return value || fallback;
	};

	const getRootNumber = (name, fallback) => {
		const value = Number.parseFloat(getRootToken(name, String(fallback)));
		return Number.isFinite(value) ? value : fallback;
	};

	const getRootTimeMs = (name, fallback) => {
		const value = parseTimeToMs(getRootToken(name, `${fallback}ms`));
		return Number.isFinite(value) && value >= 0 ? value : fallback;
	};

	const getRootBoolean = (name, fallback) => {
		const normalized = getRootToken(name, String(fallback)).toLowerCase();
		if (["true", "1", "yes", "on"].includes(normalized)) {
			return true;
		}

		if (["false", "0", "no", "off"].includes(normalized)) {
			return false;
		}

		return fallback;
	};

	// Animated starfield background.
	const skyCanvas = document.getElementById("skyBackground");
	if (skyCanvas instanceof HTMLCanvasElement) {
		const ctx = skyCanvas.getContext("2d");
		if (ctx) {
			const stars = [];
			let canvasWidth = 0;
			let canvasHeight = 0;
			let driftX = 0;
			let driftY = 0;
			let animationHandle = 0;
			let lastFrameTime = 0;

			const createStar = () => {
				const depth = Math.random();
				const radius = 0.45 + depth * 1.7;
				const speed = 0.005 + depth * 0.055;
				const motionSelector = Math.random();
				const angleVariance = motionSelector < 0.75
					? (Math.random() - 0.5) * 0.42
					: motionSelector < 0.92
						? (Math.random() - 0.5) * 1.14
						: (Math.random() - 0.5) * 2.4;
				const baseAngle = 0.34 + angleVariance;
				const baseVx = Math.cos(baseAngle) * speed;
				const baseVy = Math.sin(baseAngle) * speed;
				const alpha = 0.2 + Math.random() * 0.55;
				const twinkleSpeed = 0.12 + Math.random() * 2.5;
				const shimmerSpeed = 0.08 + Math.random() * 0.9;
				const jitterSpeed = 0.5 + Math.random() * 4.2;
				const beaconSpeed = 0.75 + Math.random() * 2.2;
				const isBeacon = Math.random() < 0.22;
				return {
					x: Math.random() * canvasWidth,
					y: Math.random() * canvasHeight,
					radius,
					speed,
					baseVx,
					baseVy,
					curveAmpX: (Math.random() - 0.5) * 0.018,
					curveAmpY: (Math.random() - 0.5) * 0.014,
					curveSpeed: 0.12 + Math.random() * 0.8,
					curvePhase: Math.random() * Math.PI * 2,
					driftInfluence: 0.35 + Math.random() * 0.95,
					alpha,
					twinkleSpeed,
					shimmerSpeed,
					jitterSpeed,
					beaconSpeed,
					isBeacon,
					phase: Math.random() * Math.PI * 2,
					shimmerPhase: Math.random() * Math.PI * 2,
					jitterPhase: Math.random() * Math.PI * 2,
					beaconPhase: Math.random() * Math.PI * 2,
					pulseSharpness: 2.4 + Math.random() * 4.1,
					pulseAmount: 0.18 + Math.random() * 0.5,
					baseGlow: 0.09 + Math.random() * 0.25,
					flashLevel: 0,
					flashStrength: 0.16 + Math.random() * 0.5,
					flashFadeRate: 0.85 + Math.random() * 2.5,
					nextFlashAt: Math.random() * 7
				};
			};

			const resetCanvas = () => {
				const dpr = window.devicePixelRatio || 1;
				canvasWidth = Math.max(window.innerWidth, 1);
				canvasHeight = Math.max(window.innerHeight, 1);

				skyCanvas.width = Math.floor(canvasWidth * dpr);
				skyCanvas.height = Math.floor(canvasHeight * dpr);
				skyCanvas.style.width = `${canvasWidth}px`;
				skyCanvas.style.height = `${canvasHeight}px`;
				ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

				const starCount = Math.floor((canvasWidth * canvasHeight) / 1500);
				stars.length = 0;
				for (let i = 0; i < starCount; i += 1) {
					stars.push(createStar());
				}
				lastFrameTime = 0;
			};

			const updateDrift = (event) => {
				const normalizedX = ((event.clientX / Math.max(canvasWidth, 1)) - 0.5) * 2;
				const normalizedY = ((event.clientY / Math.max(canvasHeight, 1)) - 0.5) * 2;
				driftX = clamp(normalizedX * 0.02, -0.02, 0.02);
				driftY = clamp(normalizedY * 0.014, -0.014, 0.014);
			};

			const animateSky = (time) => {
				const timeSeconds = time * 0.001;
				if (!lastFrameTime) {
					lastFrameTime = time;
				}
				const deltaSeconds = clamp((time - lastFrameTime) * 0.001, 0, 0.05);
				lastFrameTime = time;
				ctx.clearRect(0, 0, canvasWidth, canvasHeight);

				for (let i = 0; i < stars.length; i += 1) {
					const star = stars[i];
					const twinkleBase = 0.5 + 0.5 * Math.sin(timeSeconds * star.twinkleSpeed + star.phase);
					const shimmerBase = 0.5 + 0.5 * Math.sin(timeSeconds * star.shimmerSpeed + star.shimmerPhase);
					const jitterBase = 0.5 + 0.5 * Math.sin(timeSeconds * star.jitterSpeed + star.jitterPhase);
					const pulseWave = 0.5 + 0.5 * Math.sin(timeSeconds * star.beaconSpeed + star.beaconPhase);
					const smoothPulse = Math.pow(pulseWave, star.pulseSharpness);
					const beaconBoost = star.isBeacon ? smoothPulse * star.pulseAmount : smoothPulse * star.pulseAmount * 0.35;

					if (timeSeconds >= star.nextFlashAt) {
						star.flashLevel = 1;
						star.nextFlashAt = timeSeconds + 0.8 + Math.random() * 8.2;
					}
					star.flashLevel = Math.max(0, star.flashLevel - deltaSeconds * star.flashFadeRate);
					const flashBoost = star.flashLevel * star.flashStrength;

					const visibility = clamp(star.baseGlow + twinkleBase * 0.44 + shimmerBase * 0.22 + jitterBase * 0.26 + beaconBoost + flashBoost, 0.03, 1);
					const finalAlpha = clamp(star.alpha * visibility, 0.05, 1);

					ctx.beginPath();
					ctx.fillStyle = `rgba(255, 255, 255, ${finalAlpha})`;
					ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
					ctx.fill();

					const curveX = Math.sin(timeSeconds * star.curveSpeed + star.curvePhase) * star.curveAmpX;
					const curveY = Math.cos(timeSeconds * star.curveSpeed * 0.9 + star.curvePhase) * star.curveAmpY;
					star.x += star.baseVx + curveX + driftX * star.driftInfluence;
					star.y += star.baseVy + curveY + driftY * star.driftInfluence;

					if (star.x > canvasWidth + 4) {
						star.x = -4;
					}
					if (star.y > canvasHeight + 4) {
						star.y = -4;
					}
					if (star.x < -4) {
						star.x = canvasWidth + 4;
					}
					if (star.y < -4) {
						star.y = canvasHeight + 4;
					}
				}

				animationHandle = window.requestAnimationFrame(animateSky);
			};

			resetCanvas();
			window.addEventListener("resize", resetCanvas);
			window.addEventListener("pointermove", updateDrift, { passive: true });
			window.addEventListener("pointerleave", () => {
				driftX = 0;
				driftY = 0;
			});

			animationHandle = window.requestAnimationFrame(animateSky);
			window.addEventListener("beforeunload", () => {
				if (animationHandle) {
					window.cancelAnimationFrame(animationHandle);
				}
			});
		}
	}

	const heroSplashEntry = document.getElementById("heroSplashEntry");
	const navLinks = document.querySelectorAll('.side-nav-link[href^="#"]');
	const navPip = document.querySelector(".side-nav-pip");
	const techStackItems = Array.from(document.querySelectorAll(".tech-stack-item"));
	const NAV_SECTION_IDS = ["hero", "about", "experience", "projects", "education", "contact"];
	const splashMotion = {
		autoStartDelayMs: getRootTimeMs("--splash-auto-start-delay", 1900),
		duration: getRootToken("--splash-duration", "3.2s"),
		easing: getRootToken("--splash-easing", "ease-in-out"),
		diameterMultiplier: getRootNumber("--splash-diameter-multiplier", 1.3),
		startScale: getRootNumber("--splash-start-scale", 0.1),
		endScale: getRootNumber("--splash-end-scale", 1.3),
		midShadow: getRootToken("--splash-mid-shadow", "12px"),
		endShadow: getRootToken("--splash-end-shadow", "17px"),
		repeat: getRootBoolean("--splash-repeat-enabled", true),
		repeatDelay: getRootToken("--splash-repeat-delay", "0.4s")
	};

	// Side-nav scroll behavior and activation thresholds.
	const SCROLL_DURATION_MS = getRootTimeMs("--nav-scroll-duration", 780);
	const SECTION_TOP_GAP_PX = getRootNumber("--nav-section-top-gap", 120);
	const CENTER_TRIGGER_RATIO = getRootNumber("--nav-center-trigger-ratio", 0.5);
	const CENTER_TRIGGER_OFFSET_PX = getRootNumber("--nav-center-trigger-offset", 14);
	const ACTIVATION_SNAP_PX = getRootNumber("--nav-activation-snap", 10);
	const ACTIVATION_EPSILON_PX = 1;
	const NAV_LINE_EXTEND_TOP_PX = getRootNumber("--nav-line-extend-top", 12);
	const NAV_LINE_EXTEND_BOTTOM_PX = getRootNumber("--nav-line-extend-bottom", 12);
	const CENTER_ALIGNED_SECTIONS = new Set(["about", "contact"]);
	const TOP_GAP_SECTIONS = new Set(["experience", "projects", "education"]);

	const triggerSplashRipple = () => {
		if (!heroSplashEntry) {
			return;
		}

		setSplashRingSize();
		heroSplashEntry.classList.remove("is-rippling");
		void heroSplashEntry.offsetWidth;
		heroSplashEntry.classList.add("is-rippling");
	};

	const applySplashPreset = () => {
		if (!heroSplashEntry) {
			return;
		}

		heroSplashEntry.style.setProperty("--splash-duration", splashMotion.duration);
		heroSplashEntry.style.setProperty("--splash-easing", splashMotion.easing);
		heroSplashEntry.style.setProperty("--splash-start-scale", String(splashMotion.startScale));
		heroSplashEntry.style.setProperty("--splash-end-scale", String(splashMotion.endScale));
		heroSplashEntry.style.setProperty("--splash-mid-shadow", splashMotion.midShadow);
		heroSplashEntry.style.setProperty("--splash-end-shadow", splashMotion.endShadow);
	};

	const setSplashRingSize = () => {
		if (!heroSplashEntry) {
			return;
		}

		const rect = heroSplashEntry.getBoundingClientRect();
		const diameter = Math.max(rect.width, rect.height) * splashMotion.diameterMultiplier;
		heroSplashEntry.style.setProperty("--splash-ring-size", `${diameter}px`);
	};
	let activeScrollAnimation = 0;
	let navAnchors = [];

	const rebuildNavAnchors = () => {
		navAnchors = NAV_SECTION_IDS.map((id) => {
			const section = document.getElementById(id);
			const link = document.querySelector(`.side-nav-link[href="#${id}"]`);
			if (!section || !link) {
				return null;
			}

			return { id, section, link };
		}).filter(Boolean);
	};

	const getSectionTop = (section) => {
		return window.scrollY + section.getBoundingClientRect().top;
	};

	const getMaxScrollY = () => {
		return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
	};

	const getAnchorScrollPosition = (anchor, type) => {
		const sectionTop = getSectionTop(anchor.section);
		const sectionHeight = anchor.section.getBoundingClientRect().height;
		const sectionCenter = sectionTop + (sectionHeight / 2);

		if (anchor.id === "hero") {
			return 0;
		}

		if (CENTER_ALIGNED_SECTIONS.has(anchor.id)) {
			return Math.max(0, sectionCenter - (window.innerHeight * CENTER_TRIGGER_RATIO) - CENTER_TRIGGER_OFFSET_PX);
		}

		if (TOP_GAP_SECTIONS.has(anchor.id)) {
			return Math.max(0, sectionTop - SECTION_TOP_GAP_PX);
		}

		if (type === "activation") {
			return Math.max(0, sectionTop - (window.innerHeight * 0.4));
		}

		return sectionTop;
	};

	const getActivationYForAnchor = (anchor) => {
		return getAnchorScrollPosition(anchor, "activation");
	};

	const getTargetYForAnchor = (anchor) => {
		return getAnchorScrollPosition(anchor, "target");
	};

	const getNavProgress = () => {
		if (navAnchors.length === 0) {
			return { progress: 0, activeIndex: null };
		}

		if (navAnchors.length === 1) {
			return { progress: 0, activeIndex: 0 };
		}

		const currentScrollY = window.scrollY;
		const maxScrollY = getMaxScrollY();
		const lastIndex = navAnchors.length - 1;

		if (currentScrollY <= 1) {
			return { progress: 0, activeIndex: 0 };
		}

		if (maxScrollY - currentScrollY <= 1) {
			return { progress: lastIndex, activeIndex: lastIndex };
		}

		const activationPoints = [];
		for (let i = 0; i < navAnchors.length; i += 1) {
			const rawPoint = Math.round(getActivationYForAnchor(navAnchors[i]));
			if (i === 0) {
				activationPoints.push(rawPoint);
				continue;
			}

			const previousPoint = activationPoints[i - 1];
			activationPoints.push(Math.max(rawPoint, previousPoint + 0.01));
		}

		if (currentScrollY <= activationPoints[0]) {
			return { progress: 0, activeIndex: 0 };
		}

		let progress = lastIndex;
		for (let i = 0; i < navAnchors.length - 1; i += 1) {
			const startY = activationPoints[i];
			const endY = activationPoints[i + 1];

			if (currentScrollY >= startY && currentScrollY < endY) {
				const span = Math.max(1, endY - startY);
				const blend = clamp((currentScrollY - startY) / span, 0, 1);
				progress = i + blend;
				break;
			}
		}

		let activeIndex = null;
		let minDistance = Number.POSITIVE_INFINITY;
		for (let i = 0; i < activationPoints.length; i += 1) {
			const distance = Math.abs(currentScrollY - activationPoints[i]);
			if (distance < minDistance) {
				minDistance = distance;
				activeIndex = i;
			}
		}

		if (minDistance > ACTIVATION_SNAP_PX) {
			activeIndex = null;
		}

		for (let i = 1; i < activationPoints.length; i += 1) {
			if (currentScrollY >= activationPoints[i] - ACTIVATION_EPSILON_PX) {
				continue;
			}
			if (currentScrollY < activationPoints[i] - ACTIVATION_EPSILON_PX && i > 0) {
				progress = clamp(progress, i - 1, i);
				break;
			}
		}

		return { progress, activeIndex };
	};

	const updateActiveNavSection = () => {
		if (navAnchors.length === 0) {
			return;
		}

		const { progress, activeIndex } = getNavProgress();
		navAnchors.forEach((anchor, index) => {
			anchor.link.classList.toggle("side-nav-link--active", activeIndex !== null && index === activeIndex);
		});

		if (navPip) {
			const navList = navPip.closest(".side-nav-links");
			if (navList) {
				const listRect = navList.getBoundingClientRect();
				const lastMarkerIndex = navAnchors.length - 1;
				const markerPositions = navAnchors.map((anchor) => {
					const rect = anchor.link.getBoundingClientRect();
					return rect.top + (rect.height / 2) - listRect.top;
				});

				const firstMarker = markerPositions[0];
				const lastMarker = markerPositions[lastMarkerIndex];
				const lineTop = Math.max(0, firstMarker - NAV_LINE_EXTEND_TOP_PX);
				const shouldTrimBottomRail = activeIndex === lastMarkerIndex;
				const lineBottom = shouldTrimBottomRail
					? Math.max(0, listRect.height - lastMarker)
					: Math.max(0, listRect.height - lastMarker - NAV_LINE_EXTEND_BOTTOM_PX);
				navList.style.setProperty("--nav-line-top", `${lineTop}px`);
				navList.style.setProperty("--nav-line-bottom", `${lineBottom}px`);

				const lowerIndex = clamp(Math.floor(progress), 0, lastMarkerIndex);
				const upperIndex = clamp(lowerIndex + 1, 0, lastMarkerIndex);
				const blend = clamp(progress - lowerIndex, 0, 1);
				const lowerY = markerPositions[lowerIndex];
				const upperY = markerPositions[upperIndex];
				const pipY = lowerY + ((upperY - lowerY) * blend);
				navPip.style.top = `${pipY}px`;
			}
		}
	};

	const smoothScrollToSection = (section) => {
		if (!section) {
			return;
		}

		const targetAnchor = navAnchors.find((anchor) => anchor.section === section);
		const targetY = targetAnchor
			? clamp(Math.round(getTargetYForAnchor(targetAnchor)), 0, getMaxScrollY())
			: clamp(getSectionTop(section), 0, getMaxScrollY());

		if (activeScrollAnimation) {
			window.cancelAnimationFrame(activeScrollAnimation);
			activeScrollAnimation = 0;
		}

		const startY = window.scrollY;
		const distance = targetY - startY;
		const startTime = performance.now();

		const easeInOutCubic = (t) => {
			return t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
		};

		const tick = (now) => {
			const elapsed = now - startTime;
			const progress = clamp(elapsed / SCROLL_DURATION_MS, 0, 1);
			const eased = easeInOutCubic(progress);
			window.scrollTo(0, startY + (distance * eased));
			updateActiveNavSection();

			if (progress < 1) {
				activeScrollAnimation = window.requestAnimationFrame(tick);
				return;
			}

			activeScrollAnimation = 0;
		};

		activeScrollAnimation = window.requestAnimationFrame(tick);
	};

	navLinks.forEach((link) => {
		link.addEventListener("click", (event) => {
			const targetId = link.getAttribute("href");
			if (!targetId || !targetId.startsWith("#")) {
				return;
			}

			const section = document.querySelector(targetId);
			if (!section) {
				return;
			}

			event.preventDefault();
			smoothScrollToSection(section);
		});
	});

	rebuildNavAnchors();
	updateActiveNavSection();
	window.addEventListener("scroll", updateActiveNavSection, { passive: true });
	window.addEventListener("resize", () => {
		rebuildNavAnchors();
		updateActiveNavSection();
	});
	window.addEventListener("load", () => {
		rebuildNavAnchors();
		updateActiveNavSection();
	});

	if (heroSplashEntry) {
		applySplashPreset();
		setSplashRingSize();
		window.addEventListener("resize", setSplashRingSize);

		const shouldRepeat = splashMotion.repeat === true;
		if (shouldRepeat) {
			const durationMs = parseTimeToMs(splashMotion.duration);
			const delayMs = parseTimeToMs(splashMotion.repeatDelay);
			const loopMs = Math.max(16, durationMs + delayMs);

			window.setTimeout(() => {
				triggerSplashRipple();
				window.setInterval(triggerSplashRipple, loopMs);
			}, splashMotion.autoStartDelayMs);
		}

		heroSplashEntry.addEventListener("animationend", (event) => {
			if (event.animationName === "splash-ripple" && !shouldRepeat) {
				heroSplashEntry.classList.remove("is-rippling");
			}
		});
	}

	if (techStackItems.length > 0) {
		techStackItems.forEach((item) => {
			if (!item.hasAttribute("tabindex")) {
				item.setAttribute("tabindex", "0");
			}
		});
	}

});
