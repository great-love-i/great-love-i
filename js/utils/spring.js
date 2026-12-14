// Minimal spring for the two former motion/react useSpring call sites.
// Values are plain numbers; step with clamped dt (seconds) each frame.
export function createSpring({ stiffness = 100, damping = 30, mass = 1, value = 0 } = {}) {
  return { stiffness, damping, mass, value, velocity: 0, target: value };
}

export function stepSpring(spring, dtSeconds) {
  const force =
    -spring.stiffness * (spring.value - spring.target) - spring.damping * spring.velocity;
  spring.velocity += (force / spring.mass) * dtSeconds;
  spring.value += spring.velocity * dtSeconds;
  return spring.value;
}

export function springAtRest(spring, epsilon = 0.001) {
  return Math.abs(spring.value - spring.target) < epsilon && Math.abs(spring.velocity) < epsilon;
}
