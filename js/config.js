// Site root derived from this module's URL by stripping the js/ (source)
// or dist/js/ (bundle) segment, so links work at domain root and under a
// subpath such as a GitHub Pages project site, bundled or not.
const modulePath = new URL(import.meta.url).pathname;
const rootPath = modulePath.replace(/\/(?:dist\/)?js\/[^/]+$/, "/");
const siteRootUrl = new URL(rootPath === modulePath ? "../" : rootPath, import.meta.url);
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
