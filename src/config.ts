import type { Site, SocialObjects } from "./types";

export const SITE: Site = {
  website: "https://bexem.xyz/",
  author: "E. Bergamini",
  desc: "bexem: where nursing meets technology. Stay informed about networking, programming, gaming, and multimedia. Join me on the journey from hobby to side hustle.",
  title: "bexem",
  ogImage: "astropaper-og.jpg",
  lightAndDarkMode: true,
  postPerPage: 3,
};

export const LOCALE = ["en-EN"]; // set to [] to use the environment default

export const LOGO_IMAGE = {
  enable: false,
  svg: true,
  width: 216,
  height: 46,
};

export const SOCIALS: SocialObjects = [
  {
    name: "Github",
    href: "https://github.com/bexem",
    linkTitle: ` ${SITE.title} on Github`,
    active: true,
  },
  {
    name: "KoFi",
    href: "https://ko-fi.com/bexem",
    linkTitle: `${SITE.title} on Ko-Fi`,
    active: true,
  },
  {
    name: "Discord",
    href: "https://discordapp.com/users/413115069195616266",
    linkTitle: `${SITE.title} on Discord`,
    active: true,
  },
  {
    name: "PayPal",
    href: "https://paypal.me/EmanueleBergamini",
    linkTitle: `${SITE.title} on PayPal`,
    active: true,
  }
];
