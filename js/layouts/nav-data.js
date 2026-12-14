import { config, sitePath } from "../config.js";

export const navLinks = [
  {
    label: "About",
    pathname: sitePath("#about"),
  },
  {
    label: "Tech Stack",
    pathname: sitePath("#stack"),
  },
  {
    label: "Identity",
    pathname: sitePath("#identity"),
  },
  {
    label: "Education",
    pathname: sitePath("#education"),
  },
  {
    label: "Experience",
    pathname: sitePath("#experience"),
  },
  {
    label: "Contact",
    pathname: sitePath("#home-contact"),
  },
];

export const socialLinks = [
  {
    label: "GitHub",
    url: `https://github.com/${config.github}`,
    icon: "github",
  },
  {
    label: "LinkedIn",
    url: `https://www.linkedin.com/in/${config.linkedin}`,
    icon: "linkedin",
  },
  {
    label: "Instagram",
    url: `https://www.instagram.com/${config.instagram}`,
    icon: "instagram",
  },
];
