// Full list of tokens
const baseTokens = {
  black: "oklch(0% 0 0)",
  white: "oklch(100% 0 0)",
  bezierFastoutSlowin: "cubic-bezier(0.4, 0.0, 0.2, 1)",
  durationXS: "200ms",
  durationS: "300ms",
  durationM: "400ms",
  durationL: "600ms",
  durationXL: "800ms",
  systemFontStack:
    "system-ui, -apple-system, BlinkMacSystemFont, San Francisco, Roboto, Segoe UI, Ubuntu, Helvetica Neue, sans-serif",
  fontStack: `Inter, var(--systemFontStack)`,
  monoFontStack:
    "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, Liberation Mono, Courier New, monospace",
  displayFontStack: `"Space Grotesk", var(--fontStack)`,
  fontWeightRegular: 400,
  fontWeightMedium: 500,
  fontWeightBold: 700,
  fontSizeH0: "clamp(2.25rem, 1.5rem + 4.5vw, 4.5rem)",
  fontSizeH1: "clamp(2.375rem, 1.71rem + 3vw, 4rem)",
  fontSizeH2: "clamp(2.125rem, 1.6rem + 2.2vw, 3rem)",
  fontSizeH3: "clamp(1.5rem, 1.28rem + 1.1vw, 2rem)",
  fontSizeH4: "clamp(1.375rem, 1.25rem + 0.6vw, 1.5625rem)",
  fontSizeH5: "clamp(1.25rem, 1.12rem + 0.55vw, 1.4375rem)",
  fontSizeBodyXL: "clamp(1.125rem, 1rem + 0.6vw, 1.25rem)",
  fontSizeBodyL: "clamp(1.0625rem, 1rem + 0.35vw, 1.1875rem)",
  fontSizeBodyM: "clamp(1rem, 0.95rem + 0.25vw, 1.125rem)",
  fontSizeBodyS: "clamp(0.875rem, 0.85rem + 0.2vw, 1.0625rem)",
  fontSizeBodyXS: "0.875rem",
  fontSizeCaption: "0.75rem",
  lineHeightTitle: "1.1",
  lineHeightBody: "1.6",
  maxWidthS: "33.75rem",
  maxWidthL: "68.5rem",
  maxWidthProse: "68ch",
  spaceOuter: "clamp(1.25rem, 4vw, 4rem)",
  spaceXS: "0.25rem",
  spaceS: "0.5rem",
  spaceM: "1rem",
  spaceL: "1.5rem",
  spaceXL: "2rem",
  space2XL: "3rem",
  space3XL: "4rem",
  space4XL: "6rem",
  space5XL: "8rem",
  zIndex0: 0,
  zIndex1: 4,
  zIndex2: 8,
  zIndex3: 16,
  zIndex4: 32,
  zIndex5: 64,
};

// Tokens that change based on viewport size (type sizes are fluid via clamp()
// in baseTokens, so breakpoints only adjust layout widths and outer spacing)
const tokensLaptop = {
  maxWidthS: "30rem",
  maxWidthL: "62.5rem",
};

// Tokens that change based on theme
const dark = {
  background: "oklch(17.76% 0 0)",
  backgroundLight: "oklch(21.78% 0 0)",
  accent: "oklch(84.42% 0.19 202.24)",
  error: "oklch(65.91% 0.249 13.76)",
  text: "var(--white)",
  textTitle: "var(--text)",
  textBody: "color-mix(in lab, var(--text) 80%, transparent)",
  textLight: "color-mix(in lab, var(--text) 60%, transparent)",
};

const light = {
  background: "oklch(96.12% 0 0)",
  backgroundLight: "var(--white)",
  accent: "oklch(46% 0.12 202.24)",
  error: "oklch(52% 0.22 25.41)",
  text: "var(--black)",
  textTitle: "color-mix(in lab, var(--text) 90%, transparent)",
  textBody: "color-mix(in lab, var(--text) 75%, transparent)",
  textLight: "color-mix(in lab, var(--text) 62%, transparent)",
};

export const tokens = {
  base: baseTokens,
  laptop: tokensLaptop,
};

export const themes = { dark, light };
