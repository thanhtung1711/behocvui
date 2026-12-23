/* =========================================================================
   BUDDY 3D — "Bé Ong", the 3D companion in the corner of the play screen.
   Built in code from spheres, capsules and cones with three.js
   (assets/lib/three.min.js, MIT). No model file, so it works from file://.

   window.Buddy3D:
     mount(container)  put the bee's canvas inside `container` (there is one
                       bee: it moves between the play screen and the Results
                       screen); loads three.js
                       on first use. Returns a Promise<boolean> (false = this
                       device cannot show it → the caller keeps the emoji).
     react(mood)       "happy" | "think" | "nod" | "wave" | "celebrate" | ""
                       Dragging the bee sideways turns it; a moment after the
                       finger lifts it turns back to face the child.
     loadThree()       Promise<boolean>; shared with js/solid3d.js
   ========================================================================= */
(function () {
  "use strict";

  const THREE_URL = "assets/lib/three.min.js";
  const HOVER_Y = 1.55;
  const ARM_REST = 0.5;
  /** Seconds each reaction lasts. */
  const ACTIONS = { happy: 1.5, think: 1.5, nod: 0.8, wave: 1.5, celebrate: 2.6 };

  const reducedMotion = Boolean(
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  /** @type {Promise<boolean> | null} */
  let loading = null;
  /** @type {any} */
  let bee = null; // { renderer, scene, camera, parts, clock }
  /** @type {{ name: string, startedAt: number } | null} */
  let action = null;

  // Drag to turn
  const TURN_PER_PIXEL = 0.025;
  const TURN_BACK_AFTER_MS = 1200;
  let turn = 0; // radians added by dragging
  /** @type {number | null} */
  let dragX = null;
  let dragDistance = 0;
  let releasedAt = 0;

  /** @param {HTMLCanvasElement} canvas */
  function wireDrag(canvas) {
    canvas.addEventListener("pointerdown", (event) => {
      dragX = event.clientX;
      dragDistance = 0;
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener("pointermove", (event) => {
      if (dragX === null) return;
      turn += (event.clientX - dragX) * TURN_PER_PIXEL;
      dragDistance += Math.abs(event.clientX - dragX);
      dragX = event.clientX;
    });
    const release = () => {
      if (dragX === null) return;
      dragX = null;
      releasedAt = performance.now();
      // keep within half a turn so the bee comes back the short way
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    };
    canvas.addEventListener("pointerup", release);
    canvas.addEventListener("pointercancel", release);
    // A drag is not a tap: keep the click from reaching the game's tap handler
    canvas.addEventListener("click", (event) => {
      if (dragDistance > 6) event.stopPropagation();
    });
  }

  function loadThree() {
    if (!loading) {
      loading = new Promise((resolve) => {
        if (/** @type {any} */ (window).THREE) return resolve(true);
        const script = document.createElement("script");
        script.src = THREE_URL;
        script.onload = () => resolve(Boolean(/** @type {any} */ (window).THREE));
        script.onerror = () => resolve(false);
        document.head.appendChild(script);
      });
    }
    return loading;
  }

  function build() {
    const THREE = /** @type {any} */ (window).THREE;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.className = "buddy__canvas";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    camera.position.set(0, 1.75, 6.3);
    camera.lookAt(0, 1.7, 0);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xffe2a8, 1.7));
    const sun = new THREE.DirectionalLight(0xffffff, 2.0);
    sun.position.set(3, 5, 5);
    scene.add(sun);

    const material = (color, extra) =>
      new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.5 }, extra));
    const yellow = material(0xffc933);
    const brown = material(0x4a2f1b);
    const pink = material(0xff9bb0);
    const white = material(0xffffff, { roughness: 0.2 });
    const blue = material(0x4a7dff);
    const red = material(0xff5a5a);
    const wingMaterial = material(0xd8f3ff, { transparent: true, opacity: 0.65, roughness: 0.1 });

    const mesh = (geometry, mat, x, y, z, parent) => {
      const m = new THREE.Mesh(geometry, mat);
      m.position.set(x, y, z);
      parent.add(m);
      return m;
    };
    const sphere = (radius) => new THREE.SphereGeometry(radius, 28, 20);

    const root = new THREE.Group();
    scene.add(root);

    // Body with two brown stripes (latitude bands just above the surface)
    const body = new THREE.Group();
    body.position.y = -0.35;
    body.scale.set(1, 1.1, 1);
    root.add(body);
    mesh(sphere(0.55), yellow, 0, 0, 0, body);
    [1.0, 1.75].forEach((thetaStart) => {
      mesh(new THREE.SphereGeometry(0.562, 36, 6, 0, Math.PI * 2, thetaStart, 0.36), brown, 0, 0, 0, body);
    });
    const stinger = mesh(new THREE.ConeGeometry(0.09, 0.26, 16), brown, 0, -1.02, -0.08, root);
    stinger.rotation.x = Math.PI;

    // Head: eyes with a highlight, cheeks, smile
    const head = new THREE.Group();
    head.position.y = 0.72;
    root.add(head);
    mesh(sphere(0.85), yellow, 0, 0, 0, head).scale.set(1.06, 0.95, 1);
    const eyes = [-1, 1].map((side) => {
      const eye = mesh(sphere(0.17), brown, side * 0.3, -0.02, 0.76, head);
      eye.scale.z = 0.5;
      mesh(sphere(0.055), white, side * 0.3 + 0.05, 0.05, 0.85, head);
      return eye;
    });
    [-1, 1].forEach((side) => {
      mesh(sphere(0.13), pink, side * 0.53, -0.23, 0.61, head).scale.z = 0.3;
    });
    mesh(new THREE.TorusGeometry(0.12, 0.028, 10, 24, Math.PI), brown, 0, -0.22, 0.81, head).rotation.z = Math.PI;

    // Antennae: curved stalk + ball, pivot at the base so they can sway
    const antennae = [-1, 1].map((side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.45, 0.64, 0);
      head.add(pivot);
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(side * 0.05, 0.4, 0),
        new THREE.Vector3(side * 0.3, 0.52, 0.06)
      );
      mesh(new THREE.TubeGeometry(curve, 12, 0.03, 8), brown, 0, 0, 0, pivot);
      mesh(sphere(0.09), brown, side * 0.3, 0.52, 0.06, pivot);
      return pivot;
    });

    // Little graduation cap
    const cap = new THREE.Group();
    cap.position.set(0, 0.8, 0);
    cap.rotation.z = -0.14;
    head.add(cap);
    mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.18, 28), blue, 0, 0.06, 0, cap);
    mesh(new THREE.BoxGeometry(0.74, 0.05, 0.74), blue, 0, 0.17, 0, cap);
    mesh(sphere(0.05), red, 0, 0.21, 0, cap);
    mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.26, 6), red, 0.33, 0.07, 0.33, cap);
    mesh(sphere(0.045), red, 0.33, -0.07, 0.33, cap);

    // Arms pivot at the shoulder; positive z-rotation swings the right arm outwards
    const arms = [-1, 1].map((side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.48, -0.12, 0.12);
      root.add(pivot);
      mesh(new THREE.CapsuleGeometry(0.08, 0.26, 6, 12), brown, 0, -0.2, 0, pivot);
      mesh(sphere(0.12), brown, 0, -0.42, 0, pivot);
      return pivot;
    });
    const legs = [-1, 1].map((side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.2, -0.85, 0.1);
      root.add(pivot);
      mesh(new THREE.CapsuleGeometry(0.06, 0.14, 6, 12), brown, 0, -0.12, 0, pivot);
      mesh(sphere(0.1), brown, 0, -0.25, 0.04, pivot).scale.set(1, 0.7, 1.3);
      return pivot;
    });

    // Wings pivot on the back and flap around the vertical axis
    const wings = [-1, 1].map((side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.22, -0.05, -0.42);
      root.add(pivot);
      const wing = mesh(sphere(0.42), wingMaterial, side * 0.42, 0.28, 0, pivot);
      wing.scale.set(1, 1.45, 0.08);
      wing.rotation.z = -side * 0.65;
      return pivot;
    });

    return {
      renderer, scene, camera,
      parts: { root, head, eyes, antennae, arms, legs, wings },
      startedAt: performance.now(),
      width: 0, height: 0
    };
  }

  const easeInOut = (p) => p * p * (3 - 2 * p);

  /** Pose the bee. t = seconds (idle motion), name/p = running reaction and its progress 0..1 */
  function pose(t, name, p) {
    const { root, head, eyes, antennae, arms, legs, wings } = bee.parts;
    const swell = Math.sin(p * Math.PI); // 0 → 1 → 0 over the reaction

    let y = Math.sin(t * 2.2) * 0.08;
    let spin = 0;
    let flap = 38, flapSize = 0.45;
    let headX = 0, headZ = Math.sin(t * 1.3) * 0.04;
    let armLeft = ARM_REST, armRight = ARM_REST;
    let reachLeft = 0, reachRight = 0; // raised arms lean forward so the head does not hide them
    let antennaDroop = 0;

    if (name === "happy") {
      const up = Math.min(1, swell * 1.6);
      y += swell * 0.4;
      spin = easeInOut(p) * Math.PI * 2;
      armLeft = armRight = ARM_REST + up * 2.1;
      reachLeft = reachRight = up * 0.6;
    } else if (name === "celebrate") {
      // 3 stars: two hops, two full turns, arms up
      const up = Math.min(1, swell * 2.5);
      y += Math.abs(Math.sin(p * Math.PI * 2)) * 0.4;
      spin = easeInOut(p) * Math.PI * 4;
      armLeft = armRight = ARM_REST + up * 2.1;
      reachLeft = reachRight = up * 0.6;
      flap = 55;
    } else if (name === "think") {
      y -= swell * 0.2;
      headZ = swell * 0.32;
      flap = 22; flapSize = 0.3;
      antennaDroop = swell * 0.5;
    } else if (name === "nod") {
      headX = Math.sin(p * Math.PI * 4) * 0.28 * swell;
    } else if (name === "wave") {
      armRight = ARM_REST + swell * 2.1 + Math.sin(t * 14) * 0.3 * swell;
      reachRight = swell * 0.8;
      headZ = -swell * 0.12;
    }

    root.position.y = HOVER_Y + y;
    root.rotation.set(0, -0.2 + turn + spin, Math.sin(t * 1.1) * 0.04);
    head.rotation.set(headX, 0, headZ);
    arms[0].rotation.set(reachLeft, 0, -armLeft);
    arms[1].rotation.set(reachRight, 0, armRight);
    legs.forEach((leg, i) => { leg.rotation.x = Math.sin(t * 3 + i * 1.5) * 0.25; });
    wings.forEach((wing, i) => {
      wing.rotation.y = (i === 0 ? -1 : 1) * (0.2 + Math.sin(t * flap) * flapSize);
    });
    antennae.forEach((antenna, i) => {
      antenna.rotation.z = Math.sin(t * 2.5 + i) * 0.08 - (i === 0 ? -1 : 1) * antennaDroop;
    });
    const blink = (t % 3.2) < 0.12 ? 0.1 : 1;
    eyes.forEach((eye) => { eye.scale.y = blink; });
  }

  /** Match the drawing size to the canvas' CSS size. Returns false while hidden. */
  function fitToCanvas() {
    const canvas = bee.renderer.domElement;
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return false;
    if (width !== bee.width || height !== bee.height) {
      bee.width = width;
      bee.height = height;
      bee.renderer.setSize(width, height, false);
      bee.camera.aspect = width / height;
      bee.camera.updateProjectionMatrix();
    }
    return true;
  }

  function frame() {
    requestAnimationFrame(frame);
    if (!fitToCanvas()) return; // play screen is not showing
    const t = (performance.now() - bee.startedAt) / 1000;
    let name = "", p = 0;
    if (action) {
      p = (t - action.startedAt) / ACTIONS[action.name];
      if (p >= 1) action = null; else name = action.name;
    }
    if (dragX === null && turn !== 0 && performance.now() - releasedAt > TURN_BACK_AFTER_MS) {
      turn = Math.abs(turn) < 0.01 ? 0 : turn * 0.9;
    }
    // "Reduce motion": no hovering or flapping, only the short reactions
    pose(reducedMotion && !name ? 0.5 : t, name, p);
    bee.renderer.render(bee.scene, bee.camera);
  }

  /** @param {HTMLElement} container @returns {Promise<boolean>} */
  function mount(container) {
    return loadThree().then((loaded) => {
      if (!loaded) return false;
      try {
        if (!bee) {
          bee = build();
          wireDrag(bee.renderer.domElement);
          requestAnimationFrame(frame);
        }
      } catch (error) {
        // No WebGL on this device → keep the emoji buddy
        bee = null;
        loading = Promise.resolve(false);
        return false;
      }
      if (bee.renderer.domElement.parentNode !== container) container.appendChild(bee.renderer.domElement);
      return true;
    });
  }

  /** @param {string} mood */
  function react(mood) {
    if (!bee) return;
    action = ACTIONS[mood]
      ? { name: mood, startedAt: (performance.now() - bee.startedAt) / 1000 }
      : null;
  }

  /** @type {any} */ (window).Buddy3D = { mount, react, loadThree };
})();
