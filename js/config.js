// Site root derived from this module's URL (js/config.js sits one level
// below the root), so links work at domain root and under a subpath
// such as a GitHub Pages project site.
const siteRootUrl = new URL("../", import.meta.url);
export const siteRoot = siteRootUrl.href;
export const homePath = siteRootUrl.pathname;
export const siteUrl = (path = "") => new URL(path.replace(/^\//, ""), siteRootUrl).href;
export const sitePath = (path = "") => {
  const url = new URL(path.replace(/^\//, ""), siteRootUrl);
  return url.pathname + url.hash;
};
export const isHomePath = () => window.location.pathname === homePath;

export const config = {
  name: "Sumit Sharma",
  role: "Cybersecurity",
  email: "sumitsharma9753108@gmail.com",
  github: "great-love-i",
  linkedin: "sumit-sharma-a25620385",
  instagram: "sumit_sharma_o0",
  repo: "https://github.com/great-love-i/great-love-i",
};
