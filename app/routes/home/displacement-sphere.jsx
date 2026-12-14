import { useTheme } from "~/components/theme-provider";
import { Transition } from "~/components/transition";
import { useInViewport, useReducedMotion, useWindowSize } from "~/hooks";
import { startTransition, useEffect, useMemo, useRef, useState } from "react";
import { createSpring, stepSpring } from "~/utils/spring";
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
import { throttle } from "~/utils/throttle";
import { cleanRenderer, cleanScene, removeLights } from "~/utils/three";
import fragmentShader from "./displacement-sphere-fragment.glsl?raw";
import vertexShader from "./displacement-sphere-vertex.glsl?raw";
import styles from "./displacement-sphere.module.css";

const springConfig = {
  stiffness: 30,
  damping: 20,
  mass: 2,
};

export const DisplacementSphere = (props) => {
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  const start = useRef(0);
  const canvasRef = useRef(/** @type {HTMLCanvasElement | null} */ (null));
  const [failed, setFailed] = useState(false);
  const renderer = useRef(/** @type {WebGLRenderer | null} */ (null));
  const camera = useRef(/** @type {PerspectiveCamera | null} */ (null));
  const scene = useRef(/** @type {Scene | null} */ (null));
  const lights = useRef(/** @type {(DirectionalLight | AmbientLight)[] | null} */ (null));
  const uniforms = useRef(/** @type {Record<string, import("three").IUniform> | null} */ (null));
  const material = useRef(/** @type {MeshPhongMaterial | null} */ (null));
  const geometry = useRef(/** @type {SphereGeometry | null} */ (null));
  const sphere = useRef(/** @type {Mesh | null} */ (null));
  const reduceMotion = useReducedMotion();
  const isInViewport = useInViewport(canvasRef);
  const windowSize = useWindowSize();
  const rotationX = useMemo(() => createSpring(springConfig), []);
  const rotationY = useMemo(() => createSpring(springConfig), []);

  useEffect(() => {
    start.current = Date.now();
    const { innerWidth, innerHeight } = window;
    try {
      renderer.current = new WebGLRenderer({
        canvas: canvasRef.current,
        antialias: false,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      // WebGL unavailable (scoped set-state-in-effect exception in
      // .oxlintrc.json): render the no-canvas fallback via `failed`.
      setFailed(true);
      return undefined;
    }
    renderer.current.setSize(innerWidth, innerHeight);
    renderer.current.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.current.outputColorSpace = LinearSRGBColorSpace;

    camera.current = new PerspectiveCamera(54, innerWidth / innerHeight, 0.1, 100);
    camera.current.position.z = 52;

    scene.current = new Scene();

    material.current = new MeshPhongMaterial();
    material.current.specular = new Color(0x88bbcc);
    material.current.shininess = 55;
    material.current.onBeforeCompile = (shader) => {
      uniforms.current = UniformsUtils.merge([
        shader.uniforms,
        {
          time: { type: "f", value: 0 },
          uLightTheme: { value: themeRef.current === "light" ? 1 : 0 },
        },
      ]);

      shader.uniforms = uniforms.current;
      shader.vertexShader = vertexShader;
      shader.fragmentShader = fragmentShader;
    };

    startTransition(() => {
      const segments = window.innerWidth < 700 ? 72 : 128;
      geometry.current = new SphereGeometry(32, segments, segments);
      sphere.current = new Mesh(geometry.current, material.current);
      sphere.current.position.z = 0;
      scene.current.add(sphere.current);
    });

    return () => {
      cleanScene(scene.current);
      if (renderer.current) cleanRenderer(renderer.current);
    };
  }, []);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    if (!scene.current) return undefined;
    if (uniforms.current?.uLightTheme) {
      uniforms.current.uLightTheme.value = theme === "light" ? 1 : 0;
    }
    const dirLight = new DirectionalLight(0xffffff, theme === "light" ? 2.4 : 2.6);
    const ambientLight = new AmbientLight(0xffffff, theme === "light" ? 1.5 : 0.55);

    dirLight.position.z = 200;
    dirLight.position.x = 100;
    dirLight.position.y = 100;

    lights.current = [dirLight, ambientLight];
    lights.current.forEach((light) => scene.current.add(light));

    // Reduced-motion has no animation loop. Render once so theme applies.
    if (reduceMotion) {
      renderer.current?.render(scene.current, camera.current);
    }

    return () => {
      removeLights(lights.current);
    };
  }, [reduceMotion, theme]);

  useEffect(() => {
    if (!renderer.current || !camera.current || !sphere.current) return;
    const { width, height } = windowSize;

    const adjustedHeight = height + height * 0.3;
    renderer.current.setSize(width, adjustedHeight);
    camera.current.aspect = width / adjustedHeight;
    camera.current.updateProjectionMatrix();

    // Render a single frame on resize when not animating
    if (reduceMotion) {
      renderer.current.render(scene.current, camera.current);
    }

    const aspect = width / adjustedHeight;
    if (aspect < 0.7) {
      sphere.current.position.set(14, 10, 0);
    } else if (aspect < 1.15) {
      sphere.current.position.set(18, 14, 0);
    } else {
      sphere.current.position.set(22, 16, 0);
    }
  }, [reduceMotion, windowSize]);

  useEffect(() => {
    const onMouseMove = throttle((event) => {
      const position = {
        x: event.clientX / window.innerWidth,
        y: event.clientY / window.innerHeight,
      };

      rotationX.target = position.y / 2;
      rotationY.target = position.x / 2;
    }, 100);

    if (!reduceMotion && isInViewport) {
      window.addEventListener("mousemove", onMouseMove);
    }

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, [isInViewport, reduceMotion, rotationX, rotationY]);

  useEffect(() => {
    let animation;
    let lastTime;
    let lastRender = 0;

    const animate = (now = performance.now()) => {
      if (!renderer.current || !scene.current || !camera.current || !sphere.current) return;
      animation = requestAnimationFrame(animate);

      const dt = lastTime === undefined ? 1 / 60 : Math.min((now - lastTime) / 1000, 1 / 30);
      lastTime = now;

      if (uniforms.current !== undefined) {
        uniforms.current.time.value = 0.00005 * (Date.now() - start.current);
      }

      sphere.current.rotation.z += dt * 0.06;
      sphere.current.rotation.x = stepSpring(rotationX, dt);
      sphere.current.rotation.y = stepSpring(rotationY, dt);

      // Decorative slow rotation: 30fps halves GPU cost, visually identical
      if (now - lastRender < 33) return;
      lastRender = now;
      renderer.current.render(scene.current, camera.current);
    };

    if (!reduceMotion && isInViewport) {
      animate();
    } else if (renderer.current && scene.current && camera.current) {
      renderer.current.render(scene.current, camera.current);
    }

    return () => {
      cancelAnimationFrame(animation);
    };
  }, [isInViewport, reduceMotion, rotationX, rotationY]);

  if (failed) {
    return <div aria-hidden="true" className={styles.fallback} />;
  }

  return (
    <Transition in timeout={3000} nodeRef={canvasRef}>
      {({ visible, nodeRef }) => (
        <canvas
          aria-hidden="true"
          className={styles.canvas}
          data-visible={visible}
          ref={nodeRef}
          {...props}
        />
      )}
    </Transition>
  );
};
