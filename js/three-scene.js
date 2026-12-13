/* ==========================================================================
   Three.js 3D Interactive Developer Workspace
   Includes: Floating Laptop with Animated Code Editor, 3D Browser Windows,
   Floating Tech Icons, Database Cylinders, Orbiting Code Nodes, Particles,
   Mouse Parallax, Scroll Response, Adaptive Mobile Sizing & WebGL Fallback.
   ========================================================================== */

(function () {
  "use strict";

  function showWebGLFallback(canvas, fallbackEl) {
    if (canvas) canvas.style.display = "none";
    if (fallbackEl) fallbackEl.hidden = false;
  }

  function hasWebGLSupport() {
    try {
      const testCanvas = document.createElement("canvas");
      return Boolean(
        window.WebGLRenderingContext &&
          (testCanvas.getContext("webgl2") || testCanvas.getContext("webgl"))
      );
    } catch (_err) {
      return false;
    }
  }

  function createRoundedRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function createTechBadgeTexture(label, bgHex, accentHex) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 256, 256);

    const grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0, bgHex);
    grad.addColorStop(1, accentHex);
    createRoundedRectPath(ctx, 18, 18, 220, 220, 42);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 62px 'Space Grotesk', system-ui, sans-serif";
    ctx.fillText(label, 128, 132);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createBrowserTexture(title, urlText, accentColor) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 340;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 512, 340);

    // Top chrome bar
    ctx.fillStyle = "#eef4ff";
    ctx.fillRect(0, 0, 512, 54);

    // Window dots
    const dotColors = ["#ff6b1a", "#f59e0b", "#0066ff"];
    dotColors.forEach((c, idx) => {
      ctx.beginPath();
      ctx.arc(28 + idx * 20, 27, 6, 0, Math.PI * 2);
      ctx.fillStyle = c;
      ctx.fill();
    });

    // URL pill
    createRoundedRectPath(ctx, 100, 14, 386, 26, 8);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.fillStyle = "#64748b";
    ctx.font = "600 14px 'JetBrains Mono', monospace";
    ctx.fillText(urlText, 114, 31);

    // Hero banner block
    createRoundedRectPath(ctx, 24, 74, 464, 96, 14);
    const bannerGrad = ctx.createLinearGradient(24, 74, 488, 170);
    bannerGrad.addColorStop(0, accentColor);
    bannerGrad.addColorStop(1, "#0ea5e9");
    ctx.fillStyle = bannerGrad;
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 24px 'Space Grotesk', sans-serif";
    ctx.fillText(title, 44, 118);
    ctx.font = "500 14px 'Plus Jakarta Sans', sans-serif";
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.fillText("Responsive UI • REST API • MySQL", 44, 144);

    // Cards grid
    for (let i = 0; i < 3; i++) {
      const x = 24 + i * 160;
      createRoundedRectPath(ctx, x, 190, 144, 122, 12);
      ctx.fillStyle = "#f8fbff";
      ctx.fill();
      ctx.strokeStyle = "rgba(0, 102, 255, 0.16)";
      ctx.lineWidth = 2;
      ctx.stroke();

      createRoundedRectPath(ctx, x + 16, 208, 42, 12, 6);
      ctx.fillStyle = i === 1 ? "#ff6b1a" : "#0066ff";
      ctx.fill();

      createRoundedRectPath(ctx, x + 16, 236, 110, 10, 5);
      ctx.fillStyle = "#cbd5e1";
      ctx.fill();

      createRoundedRectPath(ctx, x + 16, 256, 86, 10, 5);
      ctx.fillStyle = "#e2e8f0";
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createCodeEditorAnimator() {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 320;
    const ctx = canvas.getContext("2d");
    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;

    const codeLines = [
      { text: "const developer = 'Kanike Yuvaraj';", color: "#38bdf8" },
      { text: "const stack = ['JS', 'Python', 'MySQL'];", color: "#fb923c" },
      { text: "async function buildApp(modules) {", color: "#e2e8f0" },
      { text: "  const ui = renderResponsive(modules);", color: "#93c5fd" },
      { text: "  const api = await connectREST('/api');", color: "#38bdf8" },
      { text: "  return { ui, api, status: 'ready' };", color: "#4ade80" },
      { text: "}", color: "#e2e8f0" },
      { text: "// ROSBOTZ LMS & Waste Wise ready", color: "#94a3b8" }
    ];

    function draw(elapsed, animateTyping) {
      // Dark IDE background
      ctx.fillStyle = "#0b1220";
      ctx.fillRect(0, 0, 512, 320);

      // Editor header tabs
      ctx.fillStyle = "#162033";
      ctx.fillRect(0, 0, 512, 36);
      ["#ff6b1a", "#f59e0b", "#0066ff"].forEach((dot, i) => {
        ctx.beginPath();
        ctx.arc(20 + i * 16, 18, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = dot;
        ctx.fill();
      });
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "600 13px 'JetBrains Mono', monospace";
      ctx.fillText("app.js", 82, 22);
      ctx.fillStyle = "#64748b";
      ctx.fillText("api.php", 154, 22);
      ctx.fillText("schema.sql", 232, 22);

      // Line numbers + code typing progression
      const totalChars = codeLines.reduce((sum, l) => sum + l.text.length, 0);
      const visibleChars = animateTyping
        ? Math.floor(((elapsed * 26) % (totalChars + 28)))
        : totalChars;

      let remaining = visibleChars;
      ctx.font = "500 14px 'JetBrains Mono', monospace";

      codeLines.forEach((line, index) => {
        const y = 66 + index * 27;
        ctx.fillStyle = "#475569";
        ctx.fillText(String(index + 1).padStart(2, "0"), 14, y);

        if (remaining > 0) {
          const sliceCount = Math.min(line.text.length, remaining);
          const snippet = line.text.slice(0, sliceCount);
          ctx.fillStyle = line.color;
          ctx.fillText(snippet, 48, y);

          // Blinking caret at active typing position
          if (sliceCount < line.text.length || (remaining <= line.text.length && Math.floor(elapsed * 2.5) % 2 === 0)) {
            const caretX = 48 + ctx.measureText(snippet).width + 2;
            ctx.fillStyle = "#ff6b1a";
            ctx.fillRect(caretX, y - 12, 7, 15);
          }
          remaining -= line.text.length;
        }
      });

      // Bottom status bar
      ctx.fillStyle = "#0066ff";
      ctx.fillRect(0, 294, 512, 26);
      ctx.fillStyle = "#ffffff";
      ctx.font = "600 12px 'JetBrains Mono', monospace";
      ctx.fillText("UTF-8  |  ES6+  |  Three.js Workspace", 16, 311);

      texture.needsUpdate = true;
    }

    return { texture, draw };
  }

  window.initThreeWorkspace = function initThreeWorkspace() {
    const stage = document.getElementById("hero-stage");
    const canvas = document.getElementById("hero-3d-canvas");
    const fallbackEl = document.getElementById("webgl-fallback");
    if (!stage || !canvas) return;

    if (typeof window.THREE === "undefined" || !hasWebGLSupport()) {
      showWebGLFallback(canvas, fallbackEl);
      return;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance"
      });
    } catch (_err) {
      showWebGLFallback(canvas, fallbackEl);
      return;
    }

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isSmallScreen = window.innerWidth < 768;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      stage.clientWidth / Math.max(stage.clientHeight, 1),
      0.1,
      100
    );
    camera.position.set(0, 0.55, isSmallScreen ? 10.2 : 8.1);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    renderer.outputEncoding = THREE.sRGBEncoding;

    // Lighting setup (clean studio + electric blue + warm orange rim)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.05);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);

    const blueRim = new THREE.PointLight(0x0066ff, 1.8, 18);
    blueRim.position.set(-4.5, 2.5, 3);
    scene.add(blueRim);

    const orangeRim = new THREE.PointLight(0xff6b1a, 1.5, 16);
    orangeRim.position.set(4.5, -1.5, 3.5);
    scene.add(orangeRim);

    const workspaceGroup = new THREE.Group();
    scene.add(workspaceGroup);

    // 1. Floating Laptop with Animated Code Editor
    const laptopGroup = new THREE.Group();
    const silverMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.45,
      roughness: 0.25
    });
    const darkBezelMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.2,
      roughness: 0.45
    });

    const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.11, 1.95), silverMat);
    laptopBase.position.set(0, -0.58, 0.45);
    laptopGroup.add(laptopBase);

    const keyboardPlate = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.03, 1.05), darkBezelMat);
    keyboardPlate.position.set(0, -0.51, 0.2);
    laptopGroup.add(keyboardPlate);

    const trackpad = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.02, 0.5),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.35, roughness: 0.3 })
    );
    trackpad.position.set(0, -0.515, 1.05);
    laptopGroup.add(trackpad);

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, -0.52, -0.5);
    lidPivot.rotation.x = -0.22;

    const lidShell = new THREE.Mesh(new THREE.BoxGeometry(2.85, 1.82, 0.08), silverMat);
    lidShell.position.set(0, 0.91, 0);
    lidPivot.add(lidShell);

    const bezelFrame = new THREE.Mesh(new THREE.BoxGeometry(2.72, 1.7, 0.02), darkBezelMat);
    bezelFrame.position.set(0, 0.91, 0.042);
    lidPivot.add(bezelFrame);

    const codeEditor = createCodeEditorAnimator();
    codeEditor.draw(0, !prefersReducedMotion);
    const screenMat = new THREE.MeshBasicMaterial({ map: codeEditor.texture });
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.56, 1.56), screenMat);
    screenMesh.position.set(0, 0.91, 0.056);
    lidPivot.add(screenMesh);

    laptopGroup.add(lidPivot);
    laptopGroup.position.set(-0.15, -0.1, 0);
    laptopGroup.rotation.y = 0.22;
    workspaceGroup.add(laptopGroup);

    // 2. 3D Browser Windows
    function createBrowserMesh(title, url, accent, pos, rotY) {
      const group = new THREE.Group();
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(1.95, 1.32, 0.06),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          metalness: 0.1,
          roughness: 0.25
        })
      );
      group.add(frame);

      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(1.88, 1.25),
        new THREE.MeshBasicMaterial({ map: createBrowserTexture(title, url, accent) })
      );
      screen.position.z = 0.035;
      group.add(screen);

      group.position.copy(pos);
      group.rotation.y = rotY;
      return group;
    }

    const browserLeft = createBrowserMesh(
      "ROSBOTZ LMS",
      "https://lms.rosbotz.com/",
      "#0066ff",
      new THREE.Vector3(-2.35, 0.85, -0.65),
      0.38
    );
    const browserRight = createBrowserMesh(
      "Waste Wise",
      "wastewise.app/donations",
      "#ff6b1a",
      new THREE.Vector3(2.25, 0.72, -0.45),
      -0.42
    );
    workspaceGroup.add(browserLeft, browserRight);

    // 3. Database Objects (Stacked Glowing Cylinders)
    const dbGroup = new THREE.Group();
    const dbMat = new THREE.MeshStandardMaterial({
      color: 0x0066ff,
      metalness: 0.35,
      roughness: 0.25
    });
    const dbRingMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.45
    });

    for (let i = 0; i < 3; i++) {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.22, 28), dbMat);
      disc.position.y = i * 0.3;
      dbGroup.add(disc);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.025, 12, 32), dbRingMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = i * 0.3 + 0.08;
      dbGroup.add(ring);
    }
    dbGroup.position.set(2.15, -1.05, 0.65);
    workspaceGroup.add(dbGroup);

    // 4. Floating Technology Icon Cubes
    const techConfigs = [
      { label: "HTML", c1: "#ff6b1a", c2: "#f97316", pos: [-2.3, -0.95, 0.8] },
      { label: "CSS", c1: "#0066ff", c2: "#0ea5e9", pos: [-1.45, 1.85, 0.35] },
      { label: "JS", c1: "#f59e0b", c2: "#ff6b1a", pos: [1.65, 1.82, 0.45] },
      { label: "PY", c1: "#2563eb", c2: "#38bdf8", pos: [0.1, 2.05, -0.35] }
    ];

    const techMeshes = techConfigs.map((cfg, idx) => {
      const mat = new THREE.MeshStandardMaterial({
        map: createTechBadgeTexture(cfg.label, cfg.c1, cfg.c2),
        roughness: 0.25,
        metalness: 0.15
      });
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.56), mat);
      cube.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      cube.userData = {
        baseY: cfg.pos[1],
        phase: idx * 1.35,
        rotSpeed: 0.35 + idx * 0.08
      };
      workspaceGroup.add(cube);
      return cube;
    });

    // 5. Orbiting Programming Elements & Orbital Ring
    const orbitRingMat = new THREE.MeshBasicMaterial({
      color: 0x0066ff,
      transparent: true,
      opacity: 0.28
    });
    const orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.15, 0.018, 12, 84),
      orbitRingMat
    );
    orbitRing.rotation.x = Math.PI / 2.35;
    orbitRing.rotation.y = 0.18;
    workspaceGroup.add(orbitRing);

    const orbitSymbols = [
      { label: "</>", c1: "#0066ff", c2: "#0ea5e9" },
      { label: "{ }", c1: "#ff6b1a", c2: "#fb923c" },
      { label: "SQL", c1: "#2563eb", c2: "#38bdf8" },
      { label: "API", c1: "#ff6b1a", c2: "#f59e0b" }
    ];

    const orbitNodes = orbitSymbols.map((sym, idx) => {
      const spriteMat = new THREE.SpriteMaterial({
        map: createTechBadgeTexture(sym.label, sym.c1, sym.c2),
        transparent: true
      });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.scale.set(0.52, 0.52, 0.52);
      sprite.userData = {
        angleOffset: (idx / orbitSymbols.length) * Math.PI * 2,
        radius: 3.15
      };
      workspaceGroup.add(sprite);
      return sprite;
    });

    // 6. Subtle Particle Field
    const particleCount = isSmallScreen ? 75 : 135;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const blueCol = new THREE.Color(0x0066ff);
    const orangeCol = new THREE.Color(0xff6b1a);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10.5;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 5.5 - 1.2;

      const c = i % 3 === 0 ? orangeCol : blueCol;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.085,
      vertexColors: true,
      transparent: true,
      opacity: 0.65
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    function syncSceneTheme(theme) {
      const isDark = theme === "dark";
      ambientLight.intensity = isDark ? 0.72 : 0.85;
      blueRim.intensity = isDark ? 2.4 : 1.8;
      orangeRim.intensity = isDark ? 1.9 : 1.5;
      orbitRingMat.color.setHex(isDark ? 0x38bdf8 : 0x0066ff);
      orbitRingMat.opacity = isDark ? 0.45 : 0.28;
      particleMat.opacity = isDark ? 0.88 : 0.65;
      if (prefersReducedMotion) {
        renderer.render(scene, camera);
      }
    }

    syncSceneTheme(document.documentElement.getAttribute("data-theme") || "light");
    window.addEventListener("themechange", (event) => {
      syncSceneTheme(event.detail && event.detail.theme ? event.detail.theme : "light");
    });

    // Mouse Parallax & Scroll-Responsive Motion
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let scrollFactor = 0;

    window.addEventListener(
      "pointermove",
      (event) => {
        const rect = stage.getBoundingClientRect();
        const nx = ((event.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
        const ny = ((event.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
        pointer.targetX = Math.max(-1, Math.min(1, nx));
        pointer.targetY = Math.max(-1, Math.min(1, ny));
      },
      { passive: true }
    );

    window.addEventListener(
      "scroll",
      () => {
        const heroHeight = Math.max(stage.offsetHeight || 500, 1);
        scrollFactor = Math.min(1.2, Math.max(0, window.scrollY / heroHeight));
      },
      { passive: true }
    );

    // Resize Observer / Window Resize
    function handleResize() {
      const width = stage.clientWidth;
      const height = Math.max(stage.clientHeight, 1);
      camera.aspect = width / height;
      camera.position.z = width < 520 ? 10.2 : 8.1;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    }

    window.addEventListener("resize", handleResize);

    // Pause rendering when off-screen or hidden for performance
    let isVisible = true;
    let rafId = null;

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isVisible = entry.isIntersecting;
          });
        },
        { threshold: 0.05 }
      );
      observer.observe(stage);
    }

    const startTime = performance.now();
    let lastCodeDraw = 0;

    function renderFrame(now) {
      rafId = requestAnimationFrame(renderFrame);
      if (!isVisible || document.hidden) return;

      const elapsed = (now - startTime) * 0.001;

      // Redraw code editor texture at ~15fps to keep CPU load tiny
      if (now - lastCodeDraw > 66) {
        codeEditor.draw(elapsed, !prefersReducedMotion);
        lastCodeDraw = now;
      }

      // Smooth pointer & scroll interpolation
      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;

      workspaceGroup.rotation.y = pointer.x * 0.24 + scrollFactor * 0.35;
      workspaceGroup.rotation.x = pointer.y * 0.14 - scrollFactor * 0.12;
      workspaceGroup.position.y = -scrollFactor * 0.45;

      // Floating motion
      laptopGroup.position.y = -0.1 + Math.sin(elapsed * 1.4) * 0.09;
      browserLeft.position.y = 0.85 + Math.sin(elapsed * 1.2 + 1) * 0.11;
      browserRight.position.y = 0.72 + Math.cos(elapsed * 1.3 + 0.5) * 0.11;
      dbGroup.position.y = -1.05 + Math.sin(elapsed * 1.6 + 2) * 0.08;
      dbGroup.rotation.y = elapsed * 0.35;

      techMeshes.forEach((cube) => {
        cube.position.y = cube.userData.baseY + Math.sin(elapsed * 1.5 + cube.userData.phase) * 0.12;
        cube.rotation.x = elapsed * cube.userData.rotSpeed * 0.6;
        cube.rotation.y = elapsed * cube.userData.rotSpeed;
      });

      orbitNodes.forEach((node) => {
        const angle = elapsed * 0.42 + node.userData.angleOffset;
        const r = node.userData.radius;
        node.position.set(
          Math.cos(angle) * r,
          Math.sin(angle * 1.2) * 0.55,
          Math.sin(angle) * r * 0.65
        );
      });

      particles.rotation.y = elapsed * 0.04;
      renderer.render(scene, camera);
    }

    if (prefersReducedMotion) {
      // Static initial render when user prefers reduced motion
      orbitNodes.forEach((node) => {
        const angle = node.userData.angleOffset;
        const r = node.userData.radius;
        node.position.set(Math.cos(angle) * r, 0.25, Math.sin(angle) * r * 0.65);
      });
      renderer.render(scene, camera);
    } else {
      rafId = requestAnimationFrame(renderFrame);
    }

    window.addEventListener("beforeunload", () => {
      if (rafId) cancelAnimationFrame(rafId);
      renderer.dispose();
    });
  };
})();
