/* =========================================================================
   SOLID 3D — turnable solids (cube, box, cylinder, sphere) for Maths.
   Uses three.js (loaded by js/buddy3d.js → window.Buddy3D.loadThree).

   Engines only write a placeholder into their HTML; this file finds every
   placeholder that enters the page (also the copies on the Results screen)
   and draws the solid into it:

     <span class="solid3d" data-solid3d="cube"></span>
     <span class="solid3d solid3d--wide has-fallback" data-solid3d="box"
           data-dims="5,4,3" data-labels="5 cm|4 cm|3 cm"
           data-highlight="lateral">…flat SVG shown when 3D is unavailable…</span>

   data-solid3d     cube | box | cylinder | sphere
   data-dims        box: length,width,height (drawn to scale)
   data-labels      edge labels, same order as data-dims (cube: one label)
   data-highlight   lateral (4 side faces) | total (all 6 faces)

   Plain solids spin slowly; labelled ones only sway so the labels stay
   readable. Dragging sideways turns a solid. All solids share ONE WebGL
   context (browsers allow only a few): each is rendered in turn and copied
   into its own 2D canvas.
   ========================================================================= */
(function () {
  "use strict";

  const SURFACE = 380; // CSS px, side of the shared drawing surface (largest solid shown)
  const TURN_PER_PIXEL = 0.02;
  /** side / top-bottom face colours per solid */
  const COLORS = {
    cube: [0x74c0fc, 0xa5d8ff],
    box: [0xb197fc, 0xd0bfff],
    cylinder: [0x8ce99a, 0xb2f2bb],
    sphere: [0xffa8a8, 0xffa8a8]
  };
  const FIGURE_COLORS = [0x74c0fc, 0xa5d8ff]; // solids with measurements (same blue as the flat figures)
  const HIGHLIGHTS = { lateral: [0xffa94d, 0xe9ecef], total: [0xffa94d, 0xffc078] };

  const reducedMotion = Boolean(
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  /** @type {any} */
  let THREE = null;
  /** @type {any} */
  let renderer = null;
  let pixelRatio = 1;
  let unavailable = false;
  let starting = false;
  let scanQueued = false;
  /** @type {any[]} */
  const views = [];
  /** canvases created by this file (a copied placeholder carries a dead one) */
  const ownCanvases = new WeakSet();

  /** @param {string} text  small white tag with dark text, always facing the camera */
  function labelSprite(text) {
    const canvas = document.createElement("canvas");
    const height = 96;
    let ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
    const font = '800 52px "Baloo 2", system-ui, sans-serif';
    ctx.font = font;
    canvas.width = Math.ceil(ctx.measureText(text).width) + 48;
    canvas.height = height;
    ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
    ctx.font = font;
    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(2, 8, canvas.width - 4, height - 16, 30) : ctx.rect(2, 8, canvas.width - 4, height - 16);
    ctx.fill();
    ctx.fillStyle = "#1c2a6b";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, canvas.width / 2, height / 2 + 4);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthTest: false, transparent: true }));
    sprite.scale.set(0.6 * canvas.width / height, 0.6, 1);
    sprite.renderOrder = 10;
    return sprite;
  }

  /** @param {{ kind: string, dims: number[], labels: string[], highlight: string }} spec */
  function buildScene(spec) {
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff, 0xc5d3ea, 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 1.9);
    sun.position.set(2.5, 5, 4);
    scene.add(sun);

    const labelled = spec.labels.length > 0;
    const colors = HIGHLIGHTS[spec.highlight] || (spec.dims.length ? FIGURE_COLORS : COLORS[spec.kind]) || COLORS.cube;
    const side = new THREE.MeshStandardMaterial({ color: colors[0], roughness: 0.55 });
    const cap = new THREE.MeshStandardMaterial({ color: colors[1], roughness: 0.55 });
    const object = new THREE.Group();
    scene.add(object);

    let geometry, materials;
    let half = [0.75, 0.75, 0.75]; // half sizes along x, y, z
    if (spec.kind === "sphere") {
      geometry = new THREE.SphereGeometry(1, 40, 28);
      materials = side;
      // three rings so the turning is visible and it does not look like a flat circle
      const ring = new THREE.MeshBasicMaterial({ color: 0xe03131 });
      [[Math.PI / 2, 0], [0, 0], [0, Math.PI / 2]].forEach(([x, y]) => {
        const loop = new THREE.Mesh(new THREE.TorusGeometry(1.004, 0.014, 6, 64), ring);
        loop.rotation.set(x, y, 0);
        object.add(loop);
      });
    } else if (spec.kind === "cylinder") {
      geometry = new THREE.CylinderGeometry(0.75, 0.75, 1.7, 48);
      materials = [side, cap, cap];
    } else {
      // dims = length (x), width (z), height (y); longest edge fills the view
      const [length, width, height] = spec.kind === "box" ? (spec.dims.length === 3 ? spec.dims : [2, 1.2, 1]) : [1, 1, 1];
      const scale = (spec.kind === "box" ? 2 : 1.5) / Math.max(length, width, height);
      half = [length * scale / 2, height * scale / 2, width * scale / 2];
      geometry = new THREE.BoxGeometry(half[0] * 2, half[1] * 2, half[2] * 2);
      materials = [side, side, cap, cap, side, side]; // +x −x +y −y +z −z
    }
    object.add(new THREE.Mesh(geometry, materials));
    if (spec.kind !== "sphere") {
      object.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 30),
        new THREE.LineBasicMaterial({ color: 0x364fc7 })));
    }

    // Edge labels: front bottom edge, right bottom edge, front left upright edge
    const [hx, hy, hz] = half;
    const spots = [[0, -hy - 0.36, hz + 0.05], [hx + 0.55, -hy - 0.18, 0], [-hx - 0.62, 0, hz]];
    spec.labels.slice(0, 3).forEach((text, index) => {
      const sprite = labelSprite(text);
      sprite.position.set(spots[index][0], spots[index][1], spots[index][2]);
      object.add(sprite);
    });

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 2.1, labelled ? 6.6 : 5.6);
    camera.lookAt(0, labelled ? -0.2 : 0, 0);
    return { scene, camera, object, labelled };
  }

  /** @param {HTMLElement} box  a [data-solid3d] placeholder */
  function mount(box) {
    box.querySelectorAll(".solid3d__canvas").forEach((stale) => stale.remove());
    const spec = {
      kind: box.dataset.solid3d || "cube",
      dims: (box.dataset.dims || "").split(",").map(Number).filter((n) => n > 0),
      labels: (box.dataset.labels || "").split("|").filter(Boolean),
      highlight: box.dataset.highlight || ""
    };
    const canvas = document.createElement("canvas");
    canvas.className = "solid3d__canvas";
    ownCanvases.add(canvas);
    const view = Object.assign(buildScene(spec), {
      canvas, ctx: canvas.getContext("2d"), turn: 0, dragX: /** @type {number | null} */ (null), dragDistance: 0, drawn: false
    });

    canvas.addEventListener("pointerdown", (event) => {
      view.dragX = event.clientX;
      view.dragDistance = 0;
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener("pointermove", (event) => {
      if (view.dragX === null) return;
      view.turn += (event.clientX - view.dragX) * TURN_PER_PIXEL;
      view.dragDistance += Math.abs(event.clientX - view.dragX);
      view.dragX = event.clientX;
      view.drawn = false;
    });
    const release = () => { view.dragX = null; };
    canvas.addEventListener("pointerup", release);
    canvas.addEventListener("pointercancel", release);
    // A drag is not a tap: a solid inside an answer button must not pick that answer
    canvas.addEventListener("click", (event) => {
      if (view.dragDistance > 6) { event.stopPropagation(); event.preventDefault(); }
    });

    box.appendChild(canvas);
    box.classList.add("is-ready");
    views.push(view);
  }

  /** @param {any} view @param {number} width @param {number} height  CSS px */
  function draw(view, width, height) {
    const w = Math.min(width, SURFACE), h = Math.min(height, SURFACE);
    const pw = Math.round(w * pixelRatio), ph = Math.round(h * pixelRatio);
    if (view.canvas.width !== pw || view.canvas.height !== ph) {
      view.canvas.width = pw;
      view.canvas.height = ph;
      view.camera.aspect = w / h;
      view.camera.updateProjectionMatrix();
    }
    renderer.setViewport(0, 0, w, h);
    renderer.setScissor(0, 0, w, h);
    renderer.clear();
    renderer.render(view.scene, view.camera);
    // the viewport sits in the bottom-left corner of the shared surface
    view.ctx.clearRect(0, 0, pw, ph);
    view.ctx.drawImage(renderer.domElement, 0, renderer.domElement.height - ph, pw, ph, 0, 0, pw, ph);
  }

  /** @param {number} now */
  function frame(now) {
    requestAnimationFrame(frame);
    const t = now / 1000;
    for (let i = views.length - 1; i >= 0; i--) {
      const view = views[i];
      if (!view.canvas.isConnected) { // question changed → forget it
        view.scene.traverse((/** @type {any} */ node) => {
          if (node.geometry) node.geometry.dispose();
          if (node.isSprite) { node.material.map.dispose(); node.material.dispose(); }
        });
        views.splice(i, 1);
        continue;
      }
      const width = view.canvas.clientWidth, height = view.canvas.clientHeight;
      if (!width || !height) continue; // screen not showing
      const rect = view.canvas.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) continue; // scrolled out of view
      if (reducedMotion) {
        if (view.drawn) continue;
        view.object.rotation.y = 0.6 + view.turn;
      } else {
        view.object.rotation.y = view.turn + (view.labelled ? 0.55 + Math.sin(t * 0.7) * 0.4 : t * 0.7);
      }
      draw(view, width, height);
      view.drawn = true;
    }
  }

  function start() {
    if (starting || unavailable) return;
    const buddy = /** @type {any} */ (window).Buddy3D;
    if (!buddy || !buddy.loadThree) { unavailable = true; return; }
    starting = true;
    buddy.loadThree().then((/** @type {boolean} */ loaded) => {
      try {
        if (!loaded) throw new Error("three.js not loaded");
        THREE = /** @type {any} */ (window).THREE;
        pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(pixelRatio);
        renderer.setSize(SURFACE, SURFACE, false);
        renderer.setScissorTest(true);
        requestAnimationFrame(frame);
        scan();
      } catch (error) {
        unavailable = true; // no WebGL → placeholders keep their flat fallback
      }
    });
  }

  function scan() {
    scanQueued = false;
    if (unavailable) return;
    const boxes = document.querySelectorAll("[data-solid3d]");
    if (!boxes.length) return;
    if (!renderer) return start();
    boxes.forEach((box) => {
      const canvas = box.querySelector(".solid3d__canvas");
      if (!canvas || !ownCanvases.has(canvas)) mount(/** @type {HTMLElement} */ (box));
    });
  }

  if (typeof MutationObserver === "undefined") return; // not in a browser (content checker)
  new MutationObserver(() => {
    if (scanQueued || unavailable) return;
    scanQueued = true;
    requestAnimationFrame(scan);
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
