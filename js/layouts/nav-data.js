import { config } from "../config.js";

export const navLinks = [
  {
    label: "About",
    pathname: "/#about",
  },
  {
    label: "Tech Stack",
    pathname: "/#stack",
  },
  {
    label: "Education",
    pathname: "/#education",
  },
  {
    label: "Experience",
    pathname: "/#experience",
  },
  {
    label: "Contact",
    pathname: "/contact",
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
