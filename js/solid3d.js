/* =========================================================================
   SOLID 3D — turnable solids (cube, box, cylinder, sphere) for Maths and
   a globe for Science.
   Uses three.js (loaded by js/buddy3d.js → window.Buddy3D.loadThree).

   Engines only write a placeholder into their HTML; this file finds every
   placeholder that enters the page (also the copies on the Results screen)
   and draws the solid into it:

     <span class="solid3d" data-solid3d="cube"></span>
     <span class="solid3d solid3d--wide has-fallback" data-solid3d="box"
           data-dims="5,4,3" data-labels="5 cm|4 cm|3 cm"
           data-highlight="lateral">…flat SVG shown when 3D is unavailable…</span>

   data-solid3d     cube | box | cylinder | sphere | globe
   data-dims        box: length,width,height (drawn to scale)
   data-labels      edge labels, same order as data-dims (cube: one label)
   data-highlight   lateral (4 side faces) | total (all 6 faces)
                    globe: equator (red ring) | vietnam (red dot) |
                    zones (hot / temperate / cold bands) | daynight (lit
                    from one side only)

   The globe's map is drawn by code (rough continent outlines, no country
   borders): an image file cannot be used as a WebGL texture from file://.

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

  // Rough continent outlines as [longitude, latitude] corners. Good enough
  // for a child to recognise the continents; not a real map.
  const LAND = [
    [[-168, 66], [-156, 71], [-125, 70], [-95, 72], [-80, 73], [-62, 60], [-55, 52], [-66, 45], [-75, 35],
      [-81, 25], [-90, 29], [-97, 22], [-88, 16], [-83, 9], [-78, 8], [-95, 16], [-105, 20], [-110, 24],
      [-117, 32], [-124, 40], [-124, 48], [-135, 58], [-152, 58], [-165, 55]],
    [[-78, 8], [-72, 12], [-60, 10], [-50, 0], [-35, -6], [-39, -15], [-48, -26], [-58, -36], [-65, -45],
      [-69, -54], [-74, -50], [-72, -35], [-70, -18], [-81, -5]],
    [[-17, 21], [-10, 30], [-5, 36], [10, 37], [22, 32], [32, 31], [37, 20], [43, 12], [51, 12], [41, -3],
      [40, -15], [35, -24], [28, -33], [19, -35], [14, -22], [12, -5], [9, 4], [-5, 5], [-13, 9], [-17, 14]],
    [[44, -16], [50, -14], [48, -25], [44, -23]],
    [[-9, 37], [-9, 43], [-1, 44], [-4, 48], [3, 51], [8, 54], [8, 57], [5, 59], [6, 62], [14, 68], [26, 71],
      [40, 67], [60, 69], [70, 73], [90, 76], [105, 78], [115, 74], [140, 73], [160, 70], [180, 68], [180, 65],
      [172, 61], [163, 58], [157, 51], [155, 58], [142, 58], [135, 54], [141, 47], [130, 42], [127, 38],
      [126, 34], [122, 40], [118, 38], [122, 31], [120, 25], [110, 21], [106, 19], [109, 13], [105, 9],
      [100, 13], [99, 8], [103, 2], [100, 6], [98, 9], [97, 16], [92, 22], [87, 21], [80, 15], [78, 8],
      [73, 18], [67, 25], [57, 25], [60, 22], [52, 17], [43, 13], [35, 28], [36, 36], [27, 37], [27, 41],
      [23, 38], [20, 40], [13, 45], [18, 40], [15, 38], [8, 44], [3, 43], [0, 39], [-5, 36]],
    [[-5, 50], [1, 51], [0, 54], [-2, 58], [-6, 58], [-5, 54]],
    [[130, 32], [136, 34], [141, 36], [142, 40], [141, 45], [144, 44], [140, 41], [138, 37], [132, 35]],
    [[95, 5], [104, -3], [106, -6], [101, -3], [97, 2]],
    [[109, 1], [114, 5], [118, 5], [118, 0], [116, -4], [110, -3]],
    [[106, -6], [114, -7], [114, -8.5], [106, -7.5]],
    [[131, -1], [141, -3], [147, -6], [150, -10], [141, -9], [138, -8], [132, -4]],
    [[120, 18], [122, 18], [124, 12], [126, 7], [122, 7], [120, 13]],
    [[114, -22], [122, -17], [130, -12], [136, -12], [137, -16], [142, -11], [146, -19], [153, -26],
      [150, -37], [144, -38], [138, -35], [131, -31], [123, -34], [115, -34], [113, -26]],
    [[173, -35], [178, -38], [175, -41], [170, -46], [167, -46], [172, -41]]
  ];
  const ICE = [ // Greenland, Antarctica
    [[-55, 60], [-42, 60], [-22, 70], [-20, 80], [-40, 83], [-60, 81], [-70, 77], [-55, 70]],
    [[-180, -90], [-180, -74], [-120, -73], [-75, -72], [-60, -64], [-55, -71], [0, -70], [60, -67],
      [120, -67], [170, -72], [180, -74], [180, -90]]
  ];
  const TROPIC = 23.5, POLAR_CIRCLE = 66.5; // latitudes that separate the climate zones
  const VIETNAM = [107, 16]; // longitude, latitude
  const GLOBE_FACING = Math.PI - 0.3; // turn that brings Việt Nam to the front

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

  /** Point on a sphere's surface, matching how three.js wraps a map around it
   *  @param {number} longitude @param {number} latitude @param {number} radius */
  function onGlobe(longitude, latitude, radius) {
    const phi = (longitude + 180) * Math.PI / 180, theta = (90 - latitude) * Math.PI / 180;
    return [-Math.cos(phi) * Math.sin(theta) * radius, Math.cos(theta) * radius, Math.sin(phi) * Math.sin(theta) * radius];
  }

  /** World map as a texture: blue sea, green land, white ice
   *  @param {boolean} zones  show the climate zones instead of sea and land colours */
  function globeTexture(zones) {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
    /** @param {number} latitude */
    const row = (latitude) => (90 - latitude) / 180 * canvas.height;
    /** @param {number[][][]} shapes @param {string} fill @param {string} edge */
    const paint = (shapes, fill, edge) => {
      ctx.fillStyle = fill;
      ctx.strokeStyle = edge;
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      shapes.forEach((shape) => {
        ctx.beginPath();
        shape.forEach(([longitude, latitude], index) => {
          const x = (longitude + 180) / 360 * canvas.width;
          index ? ctx.lineTo(x, row(latitude)) : ctx.moveTo(x, row(latitude));
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
    };
    if (zones) {
      // climate zones as plain colour bands, land only as a faint shadow on top
      /** @param {number} from @param {number} to @param {string} color */
      const band = (from, to, color) => {
        ctx.fillStyle = color;
        ctx.fillRect(0, row(from), canvas.width, row(to) - row(from));
      };
      band(90, POLAR_CIRCLE, "#a5d8ff");
      band(POLAR_CIRCLE, TROPIC, "#ffe066");
      band(TROPIC, -TROPIC, "#ff8787");
      band(-TROPIC, -POLAR_CIRCLE, "#ffe066");
      band(-POLAR_CIRCLE, -90, "#a5d8ff");
      paint(LAND.concat(ICE), "rgba(0, 0, 0, 0.14)", "rgba(0, 0, 0, 0.3)");
    } else {
      ctx.fillStyle = "#339af0";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      paint(LAND, "#69db7c", "#2f9e44");
      paint(ICE, "#f8f9fa", "#ced4da");
      ctx.fillStyle = "#f8f9fa"; // ice around the North Pole
      ctx.fillRect(0, 0, canvas.width, row(84));
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  /** @param {any} object  the turning group @param {string} highlight */
  function addGlobe(object, highlight) {
    object.add(new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32),
      new THREE.MeshStandardMaterial({ map: globeTexture(highlight === "zones"), roughness: 0.7 })));
    // the axis pokes out at both poles, like on a classroom globe
    object.add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.5, 8),
      new THREE.MeshStandardMaterial({ color: 0x495057 })));
    if (highlight === "equator") {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.006, 0.022, 8, 72), new THREE.MeshBasicMaterial({ color: 0xe03131 }));
      ring.rotation.x = Math.PI / 2;
      object.add(ring);
    }
    if (highlight === "vietnam") {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), new THREE.MeshBasicMaterial({ color: 0xe03131 }));
      const [x, y, z] = onGlobe(VIETNAM[0], VIETNAM[1], 1.01);
      dot.position.set(x, y, z);
      object.add(dot);
    }
  }

  /** @param {{ kind: string, dims: number[], labels: string[], highlight: string }} spec */
  function buildScene(spec) {
    const scene = new THREE.Scene();
    const dayNight = spec.kind === "globe" && spec.highlight === "daynight";
    // day and night: light from one side only, so half of the globe stays dark
    scene.add(new THREE.HemisphereLight(0xffffff, 0xc5d3ea, dayNight ? 0.12 : 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, dayNight ? 3.2 : 1.9);
    dayNight ? sun.position.set(6, 0.5, 1.5) : sun.position.set(2.5, 5, 4);
    scene.add(sun);

    const labelled = spec.labels.length > 0;
    const colors = HIGHLIGHTS[spec.highlight] || (spec.dims.length ? FIGURE_COLORS : COLORS[spec.kind]) || COLORS.cube;
    const side = new THREE.MeshStandardMaterial({ color: colors[0], roughness: 0.55 });
    const cap = new THREE.MeshStandardMaterial({ color: colors[1], roughness: 0.55 });
    const object = new THREE.Group();
    scene.add(object);

    let geometry, materials;
    let half = [0.75, 0.75, 0.75]; // half sizes along x, y, z
    if (spec.kind === "globe") {
      const tilted = new THREE.Group(); // Earth's axis leans
      tilted.rotation.z = -0.41;
      scene.remove(object);
      tilted.add(object);
      scene.add(tilted);
      addGlobe(object, spec.highlight);
    } else if (spec.kind === "sphere") {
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
    if (geometry) object.add(new THREE.Mesh(geometry, materials));
    if (geometry && spec.kind !== "sphere") {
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
    // sway = rock gently around `facing` instead of spinning all the way round
    const sway = labelled || spec.highlight === "vietnam";
    const facing = spec.kind === "globe" ? GLOBE_FACING : labelled ? 0.55 : 0.6;
    return { scene, camera, object, sway, facing };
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
          if (node.material && node.material.map) { node.material.map.dispose(); node.material.dispose(); }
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
        view.object.rotation.y = view.facing + view.turn;
      } else {
        view.object.rotation.y = view.facing + view.turn + (view.sway ? Math.sin(t * 0.7) * 0.4 : t * 0.7);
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
