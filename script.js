/* ==========================================================================
   AUTOSYNC CLIPBOARD — Interactive Web Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* --------------------------------------------------
   * 1. Custom Cursor & Smooth Follower
   * -------------------------------------------------- */
  const cursor = document.getElementById('cursor');
  const follower = document.getElementById('cursor-follower');

  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    if (cursor) {
      cursor.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
    }
  });

  function animateCursor() {
    followerX += (mouseX - followerX) * 0.15;
    followerY += (mouseY - followerY) * 0.15;

    if (follower) {
      follower.style.transform = `translate(${followerX}px, ${followerY}px) translate(-50%, -50%)`;
    }

    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Hover scale for interactive elements
  const hoverables = document.querySelectorAll('a, button, .project-card, .info-card');
  hoverables.forEach(el => {
    el.addEventListener('mouseenter', () => {
      if (follower) {
        follower.style.width = '56px';
        follower.style.height = '56px';
        follower.style.borderColor = '#55eb78';
        follower.style.backgroundColor = 'rgba(85, 235, 120, 0.05)';
      }
    });

    el.addEventListener('mouseleave', () => {
      if (follower) {
        follower.style.width = '32px';
        follower.style.height = '32px';
        follower.style.borderColor = 'rgba(85, 235, 120, 0.4)';
        follower.style.backgroundColor = 'transparent';
      }
    });
  });


  /* --------------------------------------------------
   * 1.5 Interactive Hero Text Spotlight Reveal, Grid Shift & 3D Tilt
   * -------------------------------------------------- */
  const heroSection = document.querySelector('.hero-section');
  const heroSpotlightReveal = document.getElementById('hero-spotlight-reveal');
  const heroSpotlightLens = document.getElementById('hero-spotlight-lens');
  const heroImg = document.getElementById('hero-img');
  const backdropHeadline = document.querySelector('.hero-backdrop-headline');
  const gridPattern = document.getElementById('grid');

  if (heroSection) {
    let heroRect = heroSection.getBoundingClientRect();

    // Offscreen canvas for generating dynamic 260px radial gradient spotlight mask
    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = window.innerWidth;
    maskCanvas.height = window.innerHeight;
    const maskCtx = maskCanvas.getContext('2d');

    const updateDimensions = () => {
      heroRect = heroSection.getBoundingClientRect();
      maskCanvas.width = heroRect.width || window.innerWidth;
      maskCanvas.height = heroRect.height || window.innerHeight;
    };

    const resizeObserver = new ResizeObserver(updateDimensions);
    resizeObserver.observe(heroSection);
    window.addEventListener('resize', updateDimensions);

    // Mouse tracking refs & smoothed coordinates
    const rawMouse = { x: heroRect.width / 2, y: heroRect.height / 2 };
    const smoothMouse = { x: heroRect.width / 2, y: heroRect.height / 2 };
    const gridOffset = { x: 0, y: 0 };
    let lensX = heroRect.width / 2, lensY = heroRect.height / 2;

    heroSection.addEventListener('pointermove', (e) => {
      rawMouse.x = e.clientX - heroRect.left;
      rawMouse.y = e.clientY - heroRect.top;
    });

    heroSection.addEventListener('pointerenter', () => {
      heroSection.classList.add('is-spotlight-active');
    });

    heroSection.addEventListener('pointerleave', () => {
      heroSection.classList.remove('is-spotlight-active');
      if (heroImg) {
        heroImg.style.transform = 'none';
      }
      if (backdropHeadline) {
        backdropHeadline.style.transform = 'translateX(-50%)';
      }
      if (heroSpotlightReveal) {
        heroSpotlightReveal.style.transform = 'translateX(-50%)';
      }
    });

    // 60FPS RAF Easing Loop
    function renderFrame() {
      // 1. Ease smooth ref toward rawMouse with factor 0.1
      smoothMouse.x += (rawMouse.x - smoothMouse.x) * 0.1;
      smoothMouse.y += (rawMouse.y - smoothMouse.y) * 0.1;

      // 2. Compute normalized cx, cy and ease gridOffset toward (cx * 16, cy * 16) with factor 0.06
      const cx = (smoothMouse.x / (heroRect.width || 1)) - 0.5;
      const cy = (smoothMouse.y / (heroRect.height || 1)) - 0.5;

      gridOffset.x += (cx * 16 - gridOffset.x) * 0.06;
      gridOffset.y += (cy * 16 - gridOffset.y) * 0.06;

      if (gridPattern) {
        gridPattern.setAttribute('x', gridOffset.x);
        gridPattern.setAttribute('y', gridOffset.y);
      }

      // 3. Interactive 3D Parallax Tilt for Raccoon & Headlines
      if (heroImg) {
        heroImg.style.transform = `scale(1.02) translate(${cx * 24}px, ${cy * 24}px) rotate(${cx * 2.5}deg)`;
      }
      if (backdropHeadline) {
        backdropHeadline.style.transform = `translateX(calc(-50% + ${cx * -20}px)) translateY(${cy * -15}px)`;
      }
      if (heroSpotlightReveal) {
        heroSpotlightReveal.style.transform = `translateX(calc(-50% + ${cx * -20}px)) translateY(${cy * -15}px)`;
      }

      // 4. Smooth lens reticle movement
      if (heroSpotlightLens) {
        lensX += (smoothMouse.x - lensX) * 0.2;
        lensY += (smoothMouse.y - lensY) * 0.2;
        heroSpotlightLens.style.left = `${lensX}px`;
        heroSpotlightLens.style.top = `${lensY}px`;
      }

      // 5. Canvas Radial Gradient Spotlight Mask (Radius 260px with exact stops)
      if (heroSpotlightReveal && maskCtx) {
        const w = maskCanvas.width;
        const h = maskCanvas.height;
        maskCtx.clearRect(0, 0, w, h);

        const cursorX = smoothMouse.x;
        const cursorY = smoothMouse.y;
        const radius = 260;

        const grad = maskCtx.createRadialGradient(cursorX, cursorY, 0, cursorX, cursorY, radius);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.4, 'rgba(255,255,255,1)');
        grad.addColorStop(0.6, 'rgba(255,255,255,0.75)');
        grad.addColorStop(0.75, 'rgba(255,255,255,0.4)');
        grad.addColorStop(0.88, 'rgba(255,255,255,0.12)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');

        maskCtx.fillStyle = grad;
        maskCtx.beginPath();
        maskCtx.arc(cursorX, cursorY, radius, 0, Math.PI * 2);
        maskCtx.fill();

        const maskDataUrl = maskCanvas.toDataURL();
        heroSpotlightReveal.style.maskImage = `url(${maskDataUrl})`;
        heroSpotlightReveal.style.webkitMaskImage = `url(${maskDataUrl})`;
      }

      requestAnimationFrame(renderFrame);
    }

    renderFrame();
  }


  /* --------------------------------------------------
   * 2. Web Audio UI Sound Feedback
   * -------------------------------------------------- */
  let audioEnabled = true;
  let audioCtx = null;

  function initAudio() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        audioCtx = new AudioContext();
      }
    }
  }

  window.playUiClick = function(freq = 440, type = 'sine') {
    if (!audioEnabled) return;
    initAudio();
    if (!audioCtx) return;

    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.5, audioCtx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + 0.08);
    } catch (e) {
      console.warn("Audio context error", e);
    }
  };

  window.toggleAudio = function() {
    audioEnabled = !audioEnabled;
    const soundStatus = document.getElementById('sound-status');
    const soundIcon = document.getElementById('sound-icon');

    if (audioEnabled) {
      if (soundStatus) soundStatus.textContent = 'ON';
      if (soundIcon) soundIcon.textContent = '🔊';
      playUiClick(880);
    } else {
      if (soundStatus) soundStatus.textContent = 'OFF';
      if (soundIcon) soundIcon.textContent = '🔇';
    }
  };

  // Add subtle sound click to all buttons and links
  document.querySelectorAll('button, a').forEach(btn => {
    btn.addEventListener('click', () => playUiClick(600));
  });


  /* --------------------------------------------------
   * 3. Simulated APK Download Trigger
   * -------------------------------------------------- */
  window.triggerApkDownload = function() {
    playUiClick(900, 'triangle');
    
    // Create temporary download link for APK
    const dummyApkContent = "AutoSync Clipboard Android APK Package v2.4.0 Binary Data";
    const blob = new Blob([dummyApkContent], { type: "application/vnd.android.package-archive" });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement("a");
    a.href = url;
    a.download = "AutoSync-Clipboard-v2.4.0.apk";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    alert("🤖 AutoSync Clipboard Android APK (v2.4.0) download started! Check your downloads folder.");
  };


  /* --------------------------------------------------
   * 4. Interactive Slide-Over Drawer Data & Handler
   * -------------------------------------------------- */
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const drawerPanel = document.getElementById('drawer-panel');
  const drawerContent = document.getElementById('drawer-content');

  const drawerData = {
    downloads: `
      <h2>DOWNLOAD AUTOSYNC CLIPBOARD</h2>
      <p>Choose your platform to start syncing your clipboard seamlessly between Android and Windows in real time.</p>
      
      <div style="background: rgba(255,255,255,0.04); padding: 1.25rem; border-radius: 12px; margin-bottom: 1.5rem; border: 1px solid rgba(85,235,120,0.3);">
        <h3 style="color: #55eb78; font-size: 1.1rem; margin-bottom: 0.4rem;">🤖 ANDROID APK PACKAGE</h3>
        <p style="font-size: 0.85rem; color: #9BA49E; margin-bottom: 1rem;">Version 2.4.0 (Stable) • 12.4 MB • Android 8.0+</p>
        <button class="form-submit-btn" style="width: 100%; font-size: 0.85rem;" onclick="triggerApkDownload()">
          DOWNLOAD APK FILE (.APK) ⚡
        </button>
      </div>

      <div style="background: rgba(255,255,255,0.04); padding: 1.25rem; border-radius: 12px; margin-bottom: 1.5rem; border: 1px solid rgba(255,255,255,0.1);">
        <h3 style="color: #FFF; font-size: 1.1rem; margin-bottom: 0.4rem;">🐙 WINDOWS CLIENT (GITHUB)</h3>
        <p style="font-size: 0.85rem; color: #9BA49E; margin-bottom: 1rem;">Clone repository, build from source, or download Windows installer.</p>
        <a href="https://github.com" target="_blank" class="form-submit-btn" style="display: block; text-align: center; text-decoration: none; background: #24292e; color: #FFF; border: 1px solid rgba(255,255,255,0.2);">
          OPEN GITHUB REPOSITORY ↗
        </a>
      </div>

      <ul class="drawer-list">
        <li><span class="title">RELEASE</span><span class="detail">v2.4.0 (JULY 2026)</span></li>
        <li><span class="title">LICENSE</span><span class="detail">MIT OPEN SOURCE</span></li>
        <li><span class="title">LATENCY</span><span class="detail">&lt;20 MILLISECONDS</span></li>
      </ul>
    `,

    features: `
      <h2>CORE CAPABILITIES</h2>
      <p>Built for developers, power users, and creators who need fast, zero-friction clipboard synchronization.</p>
      <ul class="drawer-list">
        <li>
          <span class="title">INSTANT BI-DIRECTIONAL SYNC</span>
          <span class="detail">ANDROID ⇄ WINDOWS</span>
        </li>
        <li>
          <span class="title">AES-256 END-TO-END ENCRYPTION</span>
          <span class="detail">ZERO-KNOWLEDGE</span>
        </li>
        <li>
          <span class="title">BATTERY-SAVING BACKGROUND SERVICE</span>
          <span class="detail">0.1% BATTERY / DAY</span>
        </li>
        <li>
          <span class="title">SYSTEM TRAY & QUICK SETTINGS TILE</span>
          <span class="detail">1-TAP TOGGLE</span>
        </li>
        <li>
          <span class="title">CLIPBOARD HISTORY & PINNING</span>
          <span class="detail">LOCAL STORAGE</span>
        </li>
      </ul>
      <button class="form-submit-btn" onclick="openDrawer('downloads')">GET DOWNLOAD LINKS →</button>
    `,

    install: `
      <h2>3-STEP SETUP GUIDE</h2>
      <p>Get up and running in less than 60 seconds across your Android phone and Windows PC.</p>
      
      <ol style="color: #9BA49E; line-height: 1.7; font-size: 0.9rem; padding-left: 1.2rem; margin-bottom: 2rem;">
        <li style="margin-bottom: 1rem;">
          <strong style="color: #FFF;">Step 1: Download & Install Android APK</strong><br>
          Download <code style="color: #55eb78;">AutoSync-v2.4.0.apk</code> on your Android device and enable "Install from Unknown Sources".
        </li>
        <li style="margin-bottom: 1rem;">
          <strong style="color: #FFF;">Step 2: Clone or Install Windows Client</strong><br>
          Visit the GitHub repository or download the compiled Windows background app onto your PC.
        </li>
        <li style="margin-bottom: 1rem;">
          <strong style="color: #FFF;">Step 3: Scan QR Code to Pair</strong><br>
          Open AutoSync on Windows, scan the displayed QR code with your Android app, and start copying!
        </li>
      </ol>

      <button class="form-submit-btn" onclick="openDrawer('downloads')">GO TO DOWNLOADS 🚀</button>
    `,

    github: `
      <h2>GITHUB REPOSITORY</h2>
      <p>AutoSync Clipboard is 100% open-source software built for transparency and security.</p>
      <ul class="drawer-list">
        <li><span class="title">REPOSITORY</span><span class="detail">github.com/autosync-clipboard</span></li>
        <li><span class="title">STARS</span><span class="detail">⭐ 1,420+</span></li>
        <li><span class="title">STACK</span><span class="detail">KOTLIN (ANDROID) + RUST/C# (WINDOWS)</span></li>
        <li><span class="title">CONTRIBUTIONS</span><span class="detail">PULL REQUESTS WELCOME</span></li>
      </ul>
      <a href="https://github.com" target="_blank" class="form-submit-btn" style="display: block; text-align: center; text-decoration: none;">
        VISIT GITHUB REPOSITORY ↗
      </a>
    `,

    faq: `
      <h2>FREQUENTLY ASKED QUESTIONS</h2>
      <div style="display: flex; flex-direction: column; gap: 1rem; color: #9BA49E; font-size: 0.9rem;">
        <div>
          <strong style="color: #FFF;">Q: Does AutoSync require internet access?</strong>
          <p>A: AutoSync works over your local Wi-Fi network without sending data to external servers, or via encrypted peer-to-peer cloud relay when on cellular data.</p>
        </div>
        <div>
          <strong style="color: #FFF;">Q: Is my clipboard content safe?</strong>
          <p>A: Yes! All data is encrypted locally using AES-256 before transmission. No unencrypted text ever touches the network.</p>
        </div>
        <div>
          <strong style="color: #FFF;">Q: How do I get updates?</strong>
          <p>A: The Android APK checks for new updates automatically, and Windows updates are pushed via GitHub Releases.</p>
        </div>
      </div>
    `
  };

  window.openDrawer = function(key) {
    if (!drawerData[key]) return;
    drawerContent.innerHTML = drawerData[key];
    drawerBackdrop.classList.add('active');
    drawerPanel.classList.add('active');
    playUiClick(800, 'triangle');
  };

  window.closeDrawer = function() {
    drawerBackdrop.classList.remove('active');
    drawerPanel.classList.remove('active');
    playUiClick(400);
  };

  // Nav Links click binding
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const modalKey = link.getAttribute('data-modal');
      if (modalKey) {
        openDrawer(modalKey);
      }
    });
  });


  /* --------------------------------------------------
   * 5. Platform Category Filter
   * -------------------------------------------------- */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const cat = card.getAttribute('data-category');
        if (filterValue === 'all' || cat === filterValue) {
          card.style.display = 'block';
          card.style.opacity = '1';
        } else {
          card.style.opacity = '0';
          setTimeout(() => { card.style.display = 'none'; }, 200);
        }
      });
    });
  });

});
