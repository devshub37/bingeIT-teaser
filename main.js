(() => {
  const POSTERS = [
    { src: "posters/interstellar.jpg", alt: "Interstellar" },
    { src: "posters/the-dark-knight.jpg", alt: "The Dark Knight" },
    { src: "posters/dune-part-two.jpeg", alt: "Dune: Part Two" },
    { src: "posters/oppenheimer.jpg", alt: "Oppenheimer" },
    { src: "posters/inception.jpg", alt: "Inception" },
    { src: "posters/blade-runner-2049.png", alt: "Blade Runner 2049" },
    { src: "posters/parasite.png", alt: "Parasite" },
    { src: "posters/pulp-fiction.jpg", alt: "Pulp Fiction" },
    { src: "posters/the-godfather.jpg", alt: "The Godfather" },
    { src: "posters/mad-max-fury-road.jpg", alt: "Mad Max: Fury Road" },
    { src: "posters/the-matrix.png", alt: "The Matrix" },
    { src: "posters/spider-verse.jpg", alt: "Spider-Man: Across the Spider-Verse" },
    { src: "posters/shawshank-redemption.jpg", alt: "The Shawshank Redemption" },
    { src: "posters/fight-club.jpg", alt: "Fight Club" },
    { src: "posters/whiplash.jpg", alt: "Whiplash" },
    { src: "posters/spirited-away.png", alt: "Spirited Away" },
    { src: "posters/top-gun-maverick.jpg", alt: "Top Gun: Maverick" },
    { src: "posters/everything-everywhere.jpg", alt: "Everything Everywhere All at Once" },
  ];

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const prefersReducedMotion = reducedMotionQuery.matches;

  // 1. Background video half-speed playback
  const bgVideo = document.getElementById("bg-video");
  if (bgVideo) {
    const applyPlaybackRate = () => {
      bgVideo.defaultPlaybackRate = 0.5;
      bgVideo.playbackRate = 0.5;
    };

    if (prefersReducedMotion) {
      bgVideo.pause();
    } else {
      applyPlaybackRate();
      bgVideo.addEventListener("loadedmetadata", applyPlaybackRate);
      bgVideo.addEventListener("play", applyPlaybackRate);
      bgVideo.play().catch(() => {});
    }
  }

  // 2. Scroll-driven landing curtain reveal + centered Coming Soon banner
  const portalTrack = document.getElementById("portal-track");
  const leftPanel = document.getElementById("portal-left");
  const rightPanel = document.getElementById("portal-right");
  const wordmark = document.getElementById("portal-wordmark");
  const leftLogo = document.getElementById("logo-left");
  const rightLogo = document.getElementById("logo-right");
  const portalCue = document.getElementById("portal-cue");
  const comingSoonBanner = document.getElementById("coming-soon-banner");
  const shareBtn = document.getElementById("share-btn");
  const shareBtnLabel = document.getElementById("share-btn-label");

  let lastStageHeight = 0;

  function syncStageHeight() {
    const vh = window.innerHeight || 0;
    if (vh > 0 && vh !== lastStageHeight) {
      lastStageHeight = vh;
      document.documentElement.style.setProperty("--stage-h", `${vh}px`);
    }
  }

  function getMaxRevealScroll() {
    const vh = window.innerHeight || 1;
    if (portalTrack) {
      const trackTravel = portalTrack.offsetHeight - vh;
      if (trackTravel > 0) return trackTravel;
    }
    return vh * 1.15;
  }

  function applyPortalProgress(progress) {
    if (leftPanel) {
      leftPanel.style.transform = `translate3d(${(-105 * progress).toFixed(2)}%, 0, 0)`;
    }
    if (rightPanel) {
      rightPanel.style.transform = `translate3d(${(105 * progress).toFixed(2)}%, 0, 0)`;
    }

    if (wordmark) {
      const scale = 1 + 0.35 * progress;
      const opacity = progress <= 0.34 ? 1 : Math.max(0, 1 - (progress - 0.34) / 0.26);
      wordmark.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      wordmark.style.opacity = opacity.toFixed(3);
    }

    const splitShift = 46 * progress;
    if (leftLogo) {
      leftLogo.style.transform = `translate3d(${(-splitShift).toFixed(2)}%, 0, 0)`;
    }
    if (rightLogo) {
      rightLogo.style.transform = `translate3d(${splitShift.toFixed(2)}%, 0, 0)`;
    }

    if (portalCue) {
      const cueOpacity = Math.max(0, 1 - progress / 0.22);
      portalCue.style.opacity = cueOpacity.toFixed(3);
      portalCue.style.pointerEvents = cueOpacity > 0.05 ? "auto" : "none";
    }

    const bannerLinear = Math.min(1, Math.max(0, (progress - 0.54) / 0.36));
    const bannerEase = 1 - Math.pow(1 - bannerLinear, 3);

    if (comingSoonBanner) {
      const bannerScale = 0.94 + 0.06 * bannerEase;
      comingSoonBanner.style.opacity = bannerEase.toFixed(3);
      comingSoonBanner.style.transform = `translate(-50%, -50%) scale(${bannerScale.toFixed(3)})`;
    }

    if (shareBtn) {
      const shareY = 8 * (1 - bannerEase);
      shareBtn.style.opacity = bannerEase.toFixed(3);
      shareBtn.style.transform = `translate3d(-50%, ${shareY.toFixed(2)}px, 0)`;
      shareBtn.style.pointerEvents = bannerEase > 0.25 ? "auto" : "none";
    }
  }

  let scrollRafId = 0;

  function syncPortal() {
    scrollRafId = 0;
    syncStageHeight();
    if (prefersReducedMotion) {
      applyPortalProgress(1);
      return;
    }
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const progress = Math.min(Math.max(scrollY / getMaxRevealScroll(), 0), 1);
    applyPortalProgress(progress);
  }

  function scheduleSyncPortal() {
    if (!scrollRafId) {
      scrollRafId = window.requestAnimationFrame(syncPortal);
    }
  }

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", scheduleSyncPortal, { passive: true });
  }

  if (portalCue) {
    portalCue.addEventListener("click", () => {
      window.scrollTo({
        top: Math.round(getMaxRevealScroll()),
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  }

  // Share button: native Web Share API with clipboard fallback
  if (shareBtn) {
    let copiedTimer = 0;

    const showFeedback = (text) => {
      if (shareBtnLabel) shareBtnLabel.textContent = text;
      shareBtn.classList.add("is-copied");
      window.clearTimeout(copiedTimer);
      copiedTimer = window.setTimeout(() => {
        if (shareBtnLabel) shareBtnLabel.textContent = "SHARE";
        shareBtn.classList.remove("is-copied");
      }, 2200);
    };

    const copyUrlToClipboard = async (url) => {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
        return true;
      }
      const textarea = document.createElement("textarea");
      textarea.value = url;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      document.body.removeChild(textarea);
      return copied;
    };

    shareBtn.addEventListener("click", async () => {
      const shareUrl = window.location.href;
      if (typeof navigator.share === "function") {
        try {
          await navigator.share({
            title: document.title,
            text: "BingeIt — Coming Soon",
            url: shareUrl,
          });
          showFeedback("SHARED");
          return;
        } catch (err) {
          if (err && err.name === "AbortError") return;
        }
      }
      try {
        await copyUrlToClipboard(shareUrl);
        showFeedback("LINK COPIED");
      } catch {
        showFeedback("COPY FAILED");
      }
    });
  }

  window.addEventListener("scroll", scheduleSyncPortal, { passive: true });
  window.addEventListener("resize", scheduleSyncPortal, { passive: true });
  window.addEventListener("load", syncPortal);
  window.addEventListener("pageshow", syncPortal);
  syncPortal();

  // 3. 3D Golden-Angle Film Poster Vortex
  const vortexContainer = document.getElementById("vortex-container");
  if (!vortexContainer || prefersReducedMotion) return;

  const VID_W = 832;
  const VID_H = 464;
  const ORIGIN_X = 0.51;
  const ORIGIN_Y = 0.355;
  const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
  const CYCLE_SECONDS = 18;

  const items = POSTERS.map((poster, index) => {
    const card = document.createElement("div");
    card.className = "vortex-card";

    const img = document.createElement("img");
    img.src = poster.src;
    img.alt = "";
    img.loading = "eager";
    img.decoding = "async";
    img.draggable = false;

    card.appendChild(img);
    vortexContainer.appendChild(card);

    return {
      el: card,
      index,
      angle: index * GOLDEN_ANGLE,
      phase: index / POSTERS.length,
    };
  });

  function computeVortexOrigin(viewW, viewH) {
    const scale = Math.max(viewW / VID_W, viewH / VID_H);
    const renderedW = VID_W * scale;
    const renderedH = VID_H * scale;
    const offsetX = (viewW - renderedW) / 2;
    const offsetY = viewH - renderedH;
    return {
      x: offsetX + ORIGIN_X * renderedW,
      y: offsetY + ORIGIN_Y * renderedH,
    };
  }

  function computeOpacityCurve(q) {
    if (q < 0.05) return 0;
    if (q < 0.22) return (q - 0.05) / 0.17;
    if (q <= 0.78) return 1;
    return Math.max(0, (1 - q) / 0.22);
  }

  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let cardW = items[0] ? items[0].el.offsetWidth : 140;
  let cardH = items[0] ? items[0].el.offsetHeight : 210;

  function updateDimensions() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    if (items[0]) {
      cardW = items[0].el.offsetWidth || 140;
      cardH = items[0].el.offsetHeight || 210;
    }
  }

  window.addEventListener("resize", updateDimensions, { passive: true });
  updateDimensions();

  let elapsed = 0;
  let lastTime = performance.now();

  function tickVortex(now) {
    const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    elapsed += dt;

    const origin = computeVortexOrigin(viewW, viewH);
    const isMobile = viewW < 768;
    const rx = Math.max(viewW - origin.x, origin.x) * (isMobile ? 0.96 : 0.92);
    const ry = Math.max(viewH - origin.y, origin.y) * (isMobile ? 0.92 : 0.9);
    const maxOpacity = isMobile ? 0.62 : 0.88;
    const baseProgress = elapsed / CYCLE_SECONDS;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const q = (item.phase + baseProgress) % 1;
      const se = Math.pow(q, 1.24);
      const theta = item.angle + q * 1.15 + elapsed * 0.08;

      const x = origin.x + Math.cos(theta) * (rx * se) - cardW / 2;
      const y = origin.y + Math.sin(theta) * (ry * se) - cardH / 2;
      const z = -420 + se * 720;
      const scale = 0.08 + se * 1.18;
      const rotZ = Math.sin(theta) * 14 + se * 22 * (item.index % 2 === 0 ? 1 : -1);
      const opacity = computeOpacityCurve(q) * maxOpacity;

      item.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) scale(${scale.toFixed(3)}) rotateZ(${rotZ.toFixed(2)}deg)`;
      item.el.style.opacity = opacity.toFixed(3);
    }

    window.requestAnimationFrame(tickVortex);
  }

  window.requestAnimationFrame(tickVortex);
})();
