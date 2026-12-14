import { describe, expect, test } from "bun:test";
import { delay } from "./delay";
import { createSpring, springAtRest, stepSpring } from "./spring";
import { classes, cssProps, msToNum, numToMs, numToPx } from "./style";
import { throttle } from "./throttle";
import { externalUrl } from "./url";

describe("spring", () => {
  test("createSpring defaults", () => {
    expect(createSpring()).toEqual({
      stiffness: 100,
      damping: 30,
      mass: 1,
      value: 0,
      velocity: 0,
      target: 0,
    });
  });

  test("stepSpring moves value toward target", () => {
    const spring = createSpring({ value: 0 });
    spring.target = 10;
    const next = stepSpring(spring, 0.016);
    expect(next).toBeGreaterThan(0);
    expect(next).toBeLessThan(10);
  });

  test("springAtRest only when value and velocity are near target", () => {
    const spring = createSpring({ value: 5 });
    expect(springAtRest(spring)).toBe(true);
    spring.velocity = 1;
    expect(springAtRest(spring)).toBe(false);
  });
});

describe("style", () => {
  test("ms and px conversions", () => {
    expect(msToNum("1600ms")).toBe(1600);
    expect(numToMs(250)).toBe("250ms");
    expect(numToPx(12)).toBe("12px");
  });

  test("classes drops falsy values", () => {
    expect(classes("a", undefined, false, "b")).toBe("a b");
  });

  test("cssProps prefixes keys and converts numbers by key", () => {
    expect(cssProps({ delay: 200, width: 10, opacity: 0.5 })).toEqual({
      "--delay": "200ms",
      "--width": "10px",
      "--opacity": "50%",
    });
  });

  test("cssProps style argument wins on conflict", () => {
    expect(cssProps({ width: 10 }, { "--width": "1rem" })).toEqual({ "--width": "1rem" });
  });
});

describe("throttle", () => {
  test("runs first call and blocks immediate repeats within the frame", () => {
    let calls = 0;
    const throttled = throttle(() => calls++, 1000);
    throttled();
    throttled();
    expect(calls).toBe(1);
  });
});

describe("delay", () => {
  test("resolves after the timeout", async () => {
    await expect(delay(1)).resolves.toBeUndefined();
  });
});

describe("externalUrl", () => {
  const base = "https://example.com/page";

  test("returns cross-origin https URL", () => {
    expect(externalUrl("https://other.com/x", base)?.href).toBe("https://other.com/x");
  });

  test("returns cross-origin protocol-relative URL", () => {
    expect(externalUrl("//other.com/x", base)?.href).toBe("https://other.com/x");
  });

  test("returns null for same-origin links", () => {
    expect(externalUrl("/contact", base)).toBeNull();
    expect(externalUrl("#a://b", base)).toBeNull();
    expect(externalUrl("https://example.com/other", base)).toBeNull();
  });

  test("returns null for non-http schemes and invalid hrefs", () => {
    expect(externalUrl("mailto:a@b.com", base)).toBeNull();
    expect(externalUrl("http://[invalid", base)).toBeNull();
    expect(externalUrl(undefined, base)).toBeNull();
    expect(externalUrl("", base)).toBeNull();
  });
});
