import {
  ACESFilmicToneMapping,
  AmbientLight,
  CanvasTexture,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  Shape,
  SRGBColorSpace,
  TextureLoader,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { h, on } from "../dom.js";
import { motionEnabledStore, reducedMotionStore } from "../store.js";

const styles = { wrap: "mac-wrap", canvas: "mac-canvas", fallback: "mac-fallback" };

const CLOSED_ANGLE = 1.55;
const OPEN_ANGLE = -0.32;
const START_YAW = -1.05;
const FRONT_YAW = -0.38;
const clamp01 = (value) => Math.min(1, Math.max(0, value));
const smoothstep = (value) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};
const BASE_W = 3.2;
const BASE_D = 2.2;
const BASE_T = 0.12;
const LID_W = 3.2;
const LID_H = 2.14;
const LID_T = 0.04;

// Unibody slab: rounded-rectangle plan shape extruded with a small chamfer,
// so corner radii stay accurate regardless of slab thickness.
function makeSlab(width, height, thickness, cornerRadius) {
  const x = -width / 2;
  const y = -height / 2;
  const shape = new Shape();
  shape.moveTo(x + cornerRadius, y);
  shape.lineTo(x + width - cornerRadius, y);
  shape.absarc(x + width - cornerRadius, y + cornerRadius, cornerRadius, -Math.PI / 2, 0, false);
  shape.lineTo(x + width, y + height - cornerRadius);
  shape.absarc(
    x + width - cornerRadius,
    y + height - cornerRadius,
    cornerRadius,
    0,
    Math.PI / 2,
    false,
  );
  shape.lineTo(x + cornerRadius, y + height);
  shape.absarc(
    x + cornerRadius,
    y + height - cornerRadius,
    cornerRadius,
    Math.PI / 2,
    Math.PI,
    false,
  );
  shape.lineTo(x, y + cornerRadius);
  shape.absarc(x + cornerRadius, y + cornerRadius, cornerRadius, Math.PI, Math.PI * 1.5, false);

  const bevel = Math.min(0.015, thickness * 0.3);
  const geometry = new ExtrudeGeometry(shape, {
    depth: thickness - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 24,
  });
  geometry.center();
  return geometry;
}

function makeDeckTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 660;
  const ctx = canvas.getContext("2d");

  // Keyboard well
  ctx.fillStyle = "#17171a";
  ctx.beginPath();
  ctx.roundRect(64, 36, 896, 310, 24);
  ctx.fill();

  // Keys
  ctx.fillStyle = "#33333a";
  const wellX = 88;
  const wellW = 848;
  function keyRow(y, height, segments) {
    const gap = 8;
    const totalUnits = segments.reduce((sum, s) => sum + s, 0);
    const unitW = (wellW - gap * (segments.length - 1)) / totalUnits;
    let x = wellX;
    for (const units of segments) {
      const w = unitW * units + gap * (units - 1);
      ctx.beginPath();
      ctx.roundRect(x, y, w, height, 7);
      ctx.fill();
      x += w + gap;
    }
  }
  const std = (n) => Array(n).fill(1);
  keyRow(52, 30, std(13)); // function row
  keyRow(94, 42, std(14));
  keyRow(146, 42, [1.6, ...std(12), 1.4]);
  keyRow(198, 42, [1.9, ...std(11), 2.2]);
  keyRow(250, 42, [2.3, ...std(10), 2.7]);
  keyRow(302, 38, [1.4, 1.4, 1.4, 5.2, 1.4, 1.1, 1.1, 1]);

  // Trackpad
  ctx.fillStyle = "#a3a3ab";
  ctx.beginPath();
  ctx.roundRect(322, 392, 380, 224, 20);
  ctx.fill();
  ctx.strokeStyle = "#8e8e96";
  ctx.lineWidth = 3;
  ctx.stroke();

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// Accurate Apple logo silhouette (path data: Simple Icons, 24x24 viewBox)
const APPLE_LOGO_PATH =
  "M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701";

function makeLogoTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.translate(76, 76);
  ctx.scale(15, 15);
  ctx.fill(new Path2D(APPLE_LOGO_PATH));

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function roundedScreenTexture(image) {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 800;
  const ctx = canvas.getContext("2d");
  ctx.beginPath();
  ctx.roundRect(0, 0, canvas.width, canvas.height, 38);
  ctx.clip();
  // Crop to the terminal window (source is 1280x800) so its text stays
  // legible at display size instead of shrinking the whole screenshot.
  ctx.drawImage(image, 110, 80, 980, 610, 0, 0, canvas.width, canvas.height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function createMacBook({ textureSrc, alt, decorative = true }) {
  let failed = false;
  let started = false;
  let destroyed = false;
  let cleanupScene = null;

  const canvasEl = h("canvas", {
    class: styles.canvas,
    ...(decorative ? { "aria-hidden": "true" } : { "aria-label": alt, role: "img" }),
  });
  const wrapEl = h("div", { class: styles.wrap }, canvasEl);

  // Create WebGL renderer once, when first near viewport. Keep scene after
  // that. Scrolling away and back must not rebuild the whole scene.
  const startObserver = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        started = true;
        startObserver.disconnect();
        initScene();
      }
    },
    { rootMargin: "600px 0px" },
  );
  startObserver.observe(wrapEl);

  function initScene() {
    if (destroyed || started === false) return;
    const wrap = wrapEl;
    const canvas = canvasEl;

    const showFallback = () => {
      const img = h("img", {
        class: styles.fallback,
        src: textureSrc,
        alt,
        width: "1280",
        height: "800",
        fetchpriority: "high",
        decoding: "async",
      });
      wrap.replaceChildren(img);
    };

    let renderer;
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      // WebGL unavailable: render the no-canvas fallback via `failed`.
      failed = true;
      showFallback();
      return;
    }

    let cancelled = false;
    const onContextLost = (event) => {
      event.preventDefault();
      if (cancelled) return;
      cleanupScene?.();
      showFallback();
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    let reduceMotion = reducedMotionStore.get() || !motionEnabledStore.get();
    let offReducedMotion;
    let offMotionEnabled;
    const scene = new Scene();
    const camera = new PerspectiveCamera(34, 4 / 3, 0.1, 100);
    camera.position.set(0.35, 1.9, 6);
    camera.lookAt(0, 0.75, 0);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.9;

    const aluminum = new MeshStandardMaterial({
      color: new Color("#909098"),
      metalness: 0.88,
      roughness: 0.4,
      envMapIntensity: 0.7,
    });
    const darkMetal = new MeshStandardMaterial({
      color: new Color("#3a3a3c"),
      metalness: 0.7,
      roughness: 0.45,
    });
    const blackGlass = new MeshStandardMaterial({
      color: new Color("#0b0b0d"),
      metalness: 0.4,
      roughness: 0.25,
    });

    const macbook = new Group();
    macbook.rotation.y = reduceMotion ? FRONT_YAW : START_YAW;
    scene.add(macbook);

    // Base slab (plan shape in XY, rotated flat)
    const base = new Mesh(makeSlab(BASE_W, BASE_D, BASE_T, 0.17), aluminum);
    base.rotation.x = -Math.PI / 2;
    base.castShadow = true;
    base.receiveShadow = true;
    macbook.add(base);

    // Keyboard + trackpad deck
    const deck = new Mesh(
      new PlaneGeometry(2.98, 1.92),
      new MeshStandardMaterial({
        map: makeDeckTexture(),
        transparent: true,
        roughness: 0.6,
        metalness: 0.2,
      }),
    );
    deck.rotation.x = -Math.PI / 2;
    deck.position.y = BASE_T / 2 + 0.002;
    macbook.add(deck);

    // Concealed hinge at the rear edge
    const hinge = new Mesh(new CylinderGeometry(0.045, 0.045, 1.9, 24), darkMetal);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(0, BASE_T / 2, -BASE_D / 2 + 0.08);
    macbook.add(hinge);

    // Lid assembly: starts closed, opens on entrance, closes on scroll-out
    const lid = new Group();
    lid.position.set(0, BASE_T / 2, -BASE_D / 2 + 0.06);
    lid.rotation.x = reduceMotion ? OPEN_ANGLE : CLOSED_ANGLE;
    macbook.add(lid);

    const lidShell = new Mesh(makeSlab(LID_W, LID_H, LID_T, 0.17), aluminum);
    lidShell.position.y = LID_H / 2 - 0.02;
    lidShell.castShadow = true;
    lid.add(lidShell);

    // Logo on the lid back (visible while closed)
    const logo = new Mesh(
      new PlaneGeometry(0.62, 0.62),
      new MeshBasicMaterial({ map: makeLogoTexture(), transparent: true }),
    );
    logo.position.set(0, LID_H / 2 - 0.02, -LID_T / 2 - 0.002);
    logo.rotation.y = Math.PI;
    lid.add(logo);

    // Black glass front, edge to edge like a real MacBook display assembly
    const bezel = new Mesh(makeSlab(3.18, 2.12, 0.012, 0.15), blackGlass);
    bezel.position.set(0, LID_H / 2 - 0.02, LID_T / 2 + 0.004);
    lid.add(bezel);

    let tickQueued = false;
    let rafId;
    let textureDirty = true;
    const screen = new Mesh(
      new PlaneGeometry(3.08, 1.925),
      new MeshBasicMaterial({ color: new Color("#111111"), transparent: true, toneMapped: false }),
    );
    screen.position.set(0, LID_H / 2 - 0.02, LID_T / 2 + 0.011);
    lid.add(screen);

    new TextureLoader().load(textureSrc, (imageTexture) => {
      if (cancelled) {
        imageTexture.dispose();
        return;
      }
      const texture = roundedScreenTexture(imageTexture.image);
      imageTexture.dispose();
      texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      screen.material.map = texture;
      screen.material.color.set("#ffffff");
      screen.material.needsUpdate = true;
      textureDirty = true;
      scheduleTick();
    }, undefined, () => {
      if (cancelled) return;
      cleanupScene?.();
      showFallback();
    });

    // Display notch with camera
    const notch = new Mesh(makeSlab(0.52, 0.085, 0.012, 0.04), blackGlass);
    notch.position.set(0, LID_H - 0.1, LID_T / 2 + 0.012);
    lid.add(notch);
    const cameraDot = new Mesh(
      new CircleGeometry(0.018, 24),
      new MeshStandardMaterial({
        color: new Color("#16233f"),
        metalness: 0.2,
        roughness: 0.2,
      }),
    );
    cameraDot.position.set(0, LID_H - 0.1, LID_T / 2 + 0.019);
    lid.add(cameraDot);

    // Ground shadow catcher
    const ground = new Mesh(new PlaneGeometry(14, 14), new ShadowMaterial({ opacity: 0.18 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -BASE_T / 2 - 0.02;
    ground.receiveShadow = true;
    macbook.add(ground);

    // Lights
    scene.add(new AmbientLight(new Color("#ffffff"), 0.35));
    const keyLight = new DirectionalLight(new Color("#ffffff"), 1.6);
    keyLight.position.set(2.5, 5, 3.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    scene.add(keyLight);
    const fillLight = new DirectionalLight(new Color("#cfe4ff"), 0.45);
    fillLight.position.set(-4, 2, 3);
    scene.add(fillLight);

    const pmremGenerator = new PMREMGenerator(renderer);
    const roomEnvironment = new RoomEnvironment();
    scene.environment = pmremGenerator.fromScene(roomEnvironment, 0.04).texture;
    roomEnvironment.traverse((object) => {
      if (object.isMesh) {
        object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((m) => m.dispose());
      }
    });
    scene.environmentIntensity = 0.55;

    let resizeDirty = true;
    let scrollDirty = true;
    // Cache the wrap rect on scroll/resize instead of reading layout every
    // animation frame (forced reflow was a steady source of jank).
    let rect = { top: 0, bottom: 0 };
    const measure = () => {
      const bounds = wrap.getBoundingClientRect();
      rect = { top: bounds.top, bottom: bounds.bottom };
    };
    // Coalesce scroll bursts: measure at most once per frame (registered
    // before the tick's own rAF so the tick sees the fresh rect). Reading
    // layout on every raw scroll event forced a reflow per event.
    let measureQueued = false;
    let measureFrame = null;
    const onScroll = () => {
      if (!measureQueued) {
        measureQueued = true;
        measureFrame = requestAnimationFrame(() => {
          measureFrame = null;
          measureQueued = false;
          measure();
        });
      }
      scrollDirty = true;
      scheduleTick();
    };
    function resize() {
      resizeDirty = true;
      scheduleTick();
      const { clientWidth, clientHeight } = wrap;
      if (!clientWidth || !clientHeight) return;
      renderer.setSize(clientWidth, clientHeight, false);
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
      measure();
    }
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(wrap);
    const offScroll = on(window, "scroll", onScroll, { passive: true });

    let lidAngle = lid.rotation.x;
    let yawAngle = macbook.rotation.y;
    let entranceStart = null;
    let lastTime = performance.now();

    function scheduleTick() {
      if (cancelled || tickQueued) return;
      tickQueued = true;
      rafId = requestAnimationFrame(tick);
    }
    function tick() {
      tickQueued = false;
      if (cancelled) return;
      const vh = window.innerHeight;
      if (rect.bottom < -80 || rect.top > vh + 80) return;

      if (reduceMotion) {
        if (textureDirty || resizeDirty || scrollDirty) {
          renderer.render(scene, camera);
          textureDirty = false;
          resizeDirty = false;
          scrollDirty = false;
        }
        return;
      }

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Entrance clock starts when the MacBook first enters the viewport
      // (on load in the hero, on scroll-in when stacked below it on mobile)
      if (entranceStart === null && rect.top < vh && rect.bottom > 0) {
        entranceStart = now;
      }
      const t01 = clamp01(((entranceStart === null ? 0 : now - entranceStart) - 150) / 1600);
      const entranceActive = t01 < 1;
      // Fresh rect each frame only until the entrance completes; after that
      // the scroll listener keeps it current.
      if (entranceActive) measure();

      // Two-phase entrance: rotate to face the viewer, then lift the lid.
      // Scrolling the MacBook up under the header closes the lid again;
      // scrolling back reopens it (entrance stays complete once played).
      // Idle bob/wiggle fade out once the entrance completes so the scene
      // can settle and stop rendering (render-on-demand below).
      const settle = smoothstep((t01 - 0.8) / 0.2);
      const scrollFactor = clamp01((rect.bottom - 72) / (vh * 0.45));
      const targetYaw =
        MathUtils.lerp(START_YAW, FRONT_YAW, smoothstep(t01 / 0.45)) +
        Math.sin(now / 1000) * 0.04 * smoothstep(t01 / 0.45) * scrollFactor * (1 - settle);
      const targetLid = MathUtils.lerp(
        CLOSED_ANGLE,
        OPEN_ANGLE,
        smoothstep((t01 - 0.35) / 0.65) * scrollFactor,
      );

      lidAngle = MathUtils.damp(lidAngle, targetLid, 5, dt);
      yawAngle = MathUtils.damp(yawAngle, targetYaw, 5, dt);
      lid.rotation.x = lidAngle;
      macbook.rotation.y = yawAngle;
      macbook.position.y = Math.sin(now / 1000) * 0.03 * (1 - settle);

      const settled =
        !entranceActive &&
        Math.abs(targetLid - lidAngle) < 0.001 &&
        Math.abs(targetYaw - yawAngle) < 0.001;
      if (settled && !textureDirty && !resizeDirty && !scrollDirty) return;

      renderer.render(scene, camera);
      textureDirty = false;
      resizeDirty = false;
      scrollDirty = false;
      scheduleTick();
    }
    scheduleTick();

    // Follow OS reduced-motion and user pause changes mid-session: render
    // a static frame while either one disables motion.
    const onMotionChange = () => {
      reduceMotion = reducedMotionStore.get() || !motionEnabledStore.get();
      if (reduceMotion) {
        lidAngle = OPEN_ANGLE;
        yawAngle = FRONT_YAW;
        lid.rotation.x = OPEN_ANGLE;
        macbook.rotation.y = FRONT_YAW;
        macbook.position.y = 0;
        textureDirty = true;
        resizeDirty = true;
        scrollDirty = true;
      }
      scheduleTick();
    };
    offReducedMotion = reducedMotionStore.subscribe(onMotionChange);
    offMotionEnabled = motionEnabledStore.subscribe(onMotionChange);

    cleanupScene = () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(measureFrame);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      offReducedMotion?.();
      offMotionEnabled?.();
      offScroll();
      resizeObserver.disconnect();
      pmremGenerator.dispose();
      scene.environment?.dispose();
      scene.traverse((object) => {
        if (object.isMesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((m) => {
            m.map?.dispose();
            m.dispose();
          });
        }
      });
      renderer.dispose();
    };
  }

  return {
    el: wrapEl,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      startObserver.disconnect();
      cleanupScene?.();
    },
  };
}
