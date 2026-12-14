import {
  AmbientLight,
  Color,
  DirectionalLight,
  LinearSRGBColorSpace,
  Mesh,
  MeshPhongMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  UniformsUtils,
  WebGLRenderer,
} from "three";
import { h } from "../dom.js";
import { createTransition } from "../components/transition.js";
import {
  motionEnabledStore,
  observeInViewport,
  reducedMotionStore,
  themeStore,
  windowSizeStore,
} from "../store.js";
import { createSpring, stepSpring } from "../utils/spring.js";
import { throttle } from "../utils/throttle.js";
import { cleanRenderer, cleanScene, removeLights } from "./three-utils.js";
import { fragmentShader, vertexShader } from "./shaders.js";

const styles = { canvas: "sph-canvas", fallback: "sph-fallback" };

const springConfig = {
  stiffness: 30,
  damping: 20,
  mass: 2,
};

export function createDisplacementSphere(props = undefined) {
  let failed = false;
  let destroyed = false;

  const canvasEl = h("canvas", { "aria-hidden": "true", class: styles.canvas, ...props });

  const state = {
    renderer: null,
    camera: null,
    scene: null,
    lights: null,
    uniforms: null,
    material: null,
    geometry: null,
    sphere: null,
  };
  let themeRef = themeStore.get();
  let shaderTime = 0;
  const motionOff = () => reducedMotionStore.get() || !motionEnabledStore.get();
  const rotationX = createSpring(springConfig);
  const rotationY = createSpring(springConfig);
  let isInViewport = false;

  let transition;
  let fallbackEl = null;

  function renderOnce() {
    if (!failed && state.renderer && state.scene && state.camera) {
      state.renderer.render(state.scene, state.camera);
    }
  }

  function setupLights() {
    if (!state.scene) return;
    const theme = themeRef;
    if (state.uniforms?.uLightTheme) {
      state.uniforms.uLightTheme.value = theme === "light" ? 1 : 0;
    }
    if (state.lights) removeLights(state.lights);
    const dirLight = new DirectionalLight(0xffffff, theme === "light" ? 2.4 : 2.6);
    const ambientLight = new AmbientLight(0xffffff, theme === "light" ? 1.5 : 0.55);

    dirLight.position.z = 200;
    dirLight.position.x = 100;
    dirLight.position.y = 100;

    state.lights = [dirLight, ambientLight];
    state.lights.forEach((light) => state.scene.add(light));

    // Reduced-motion has no animation loop. Render once so theme applies.
    if (motionOff()) {
      renderOnce();
    }
  }

  function applyResize() {
    if (!state.renderer || !state.camera || !state.sphere) return;
    // The canvas is sized by CSS to fill the hero. Render at that exact size
    // and let CSS keep control of the display size. The canvas is not in the
    // document yet on first sizing, so fall back to the viewport there.
    const parent = canvasEl.parentElement;
    const width = parent?.clientWidth || document.documentElement.clientWidth;
    const height = parent?.clientHeight || window.innerHeight;
    if (!width || !height) return;

    state.renderer.setSize(width, height, false);
    state.camera.aspect = width / height;
    state.camera.updateProjectionMatrix();

    const aspect = width / height;
    if (aspect < 0.7) {
      state.sphere.position.set(14, 10, 0);
    } else if (aspect < 1.15) {
      state.sphere.position.set(18, 14, 0);
    } else {
      state.sphere.position.set(22, 16, 0);
    }

    // Render a single frame on resize when not animating
    if (motionOff()) {
      renderOnce();
    }
  }

  const onMouseMove = throttle((event) => {
    const position = {
      x: event.clientX / window.innerWidth,
      y: event.clientY / window.innerHeight,
    };

    rotationX.target = position.y / 2;
    rotationY.target = position.x / 2;
  }, 100);

  let mouseAttached = false;
  function syncMouseListener() {
    const reduceMotion = motionOff();
    const shouldAttach = !failed && !destroyed && !reduceMotion && isInViewport;
    if (shouldAttach && !mouseAttached) {
      window.addEventListener("mousemove", onMouseMove);
      mouseAttached = true;
    } else if (!shouldAttach && mouseAttached) {
      window.removeEventListener("mousemove", onMouseMove);
      mouseAttached = false;
    }
  }

  let animationFrame = null;
  let animateRunning = false;
  function syncAnimate() {
    const reduceMotion = motionOff();
    if (!failed && !destroyed && !reduceMotion && isInViewport) {
      if (!animateRunning) {
        animateRunning = true;
        let lastTime;
        let lastRender = 0;

        const animate = (now = performance.now()) => {
          if (destroyed) return;
          if (!state.renderer || !state.scene || !state.camera || !state.sphere) {
            animateRunning = false;
            return;
          }
          animationFrame = requestAnimationFrame(animate);

          const dt = lastTime === undefined ? 1 / 60 : Math.min((now - lastTime) / 1000, 1 / 30);
          lastTime = now;

          // Accumulate the clamped dt (same clock as the springs) so a
          // hidden tab does not jump the morph phase on return.
          shaderTime += dt * 0.05;
          if (state.uniforms !== undefined && state.uniforms !== null) {
            state.uniforms.time.value = shaderTime;
          }

          state.sphere.rotation.z += dt * 0.06;
          state.sphere.rotation.x = stepSpring(rotationX, dt);
          state.sphere.rotation.y = stepSpring(rotationY, dt);

          // Decorative slow rotation: 30fps halves GPU cost, visually identical
          if (now - lastRender < 33) return;
          lastRender = now;
          state.renderer.render(state.scene, state.camera);
        };
        animate();
      }
    } else {
      // stopping: original cancels the loop in effect cleanup
      cancelAnimationFrame(animationFrame);
      animateRunning = false;
      if (state.renderer && state.scene && state.camera) {
        renderOnce();
      }
    }
  }

  function init() {
    const { innerWidth, innerHeight } = window;
    try {
      state.renderer = new WebGLRenderer({
        canvas: canvasEl,
        antialias: false,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      // WebGL unavailable: render the no-canvas fallback via `failed`.
      failed = true;
      return;
    }
    state.renderer.setSize(document.documentElement.clientWidth, innerHeight, false);
    state.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    state.renderer.outputColorSpace = LinearSRGBColorSpace;

    state.camera = new PerspectiveCamera(54, innerWidth / innerHeight, 0.1, 100);
    state.camera.position.z = 52;

    state.scene = new Scene();

    state.material = new MeshPhongMaterial();
    state.material.specular = new Color(0x88bbcc);
    state.material.shininess = 55;
    state.material.onBeforeCompile = (shader) => {
      state.uniforms = UniformsUtils.merge([
        shader.uniforms,
        {
          time: { type: "f", value: 0 },
          uLightTheme: { value: themeRef === "light" ? 1 : 0 },
        },
      ]);

      shader.uniforms = state.uniforms;
      shader.vertexShader = vertexShader;
      shader.fragmentShader = fragmentShader;
    };

    const segments = window.innerWidth < 700 ? 72 : 128;
    state.geometry = new SphereGeometry(32, segments, segments);
    state.sphere = new Mesh(state.geometry, state.material);
    state.sphere.position.z = 0;
    state.scene.add(state.sphere);
  }

  init();

  if (failed) {
    fallbackEl = h("div", { "aria-hidden": "true", class: styles.fallback });
    transition = {
      el: fallbackEl,
      destroy() {},
      setIn() {},
    };
    return {
      el: fallbackEl,
      destroy() {
        destroyed = true;
      },
    };
  }

  // Lights + resize run like their React effects: after scene setup.
  setupLights();
  applyResize();
  syncMouseListener();
  // In-viewport state starts false; IO below will flip it and re-sync.
  const offViewport = observeInViewport(canvasEl, (next) => {
    isInViewport = next;
    applyResize();
    syncMouseListener();
    syncAnimate();
  });
  syncAnimate();

  const onContextLost = (event) => {
    event.preventDefault();
    if (destroyed || failed) return;
    failed = true;
    cancelAnimationFrame(animationFrame);
    animateRunning = false;
    syncMouseListener();
    fallbackEl = h("div", { "aria-hidden": "true", class: styles.fallback });
    canvasEl.replaceWith(fallbackEl);
  };
  canvasEl.addEventListener("webglcontextlost", onContextLost);

  const offTheme = themeStore.subscribe((theme) => {
    themeRef = theme;
    setupLights();
  });
  const onMotionChange = () => {
    setupLights();
    applyResize();
    syncMouseListener();
    syncAnimate();
  };
  const offReducedMotion = reducedMotionStore.subscribe(onMotionChange);
  const offMotionEnabled = motionEnabledStore.subscribe(onMotionChange);
  const offWindowSize = windowSizeStore.subscribe(() => {
    applyResize();
  });

  transition = createTransition({
    in: true,
    timeout: 1200,
    render: ({ nodeRef }) => {
      nodeRef.current = canvasEl;
      canvasEl.dataset.visible = "false";
      return canvasEl;
    },
    update: ({ visible }) => {
      canvasEl.dataset.visible = `${visible}`;
    },
  });

  return {
    el: canvasEl,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      cancelAnimationFrame(animationFrame);
      canvasEl.removeEventListener("webglcontextlost", onContextLost);
      if (mouseAttached) window.removeEventListener("mousemove", onMouseMove);
      offViewport();
      offTheme();
      offReducedMotion();
      offMotionEnabled();
      offWindowSize();
      transition?.destroy();
      cleanScene(state.scene);
      if (state.renderer) cleanRenderer(state.renderer);
    },
  };
}
