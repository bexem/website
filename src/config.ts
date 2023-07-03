import type { Site, SocialObjects } from "./types";

export const SITE: Site = {
  website: "https://bexem.xyz/",
  author: "E. Bergamini",
  desc: "Experience the expertise of a dedicated emergency agency nurse fueled by a deep passion for technology. At bexem LTD, we provide comprehensive nursing shift cover services while also specializing in the creation of dynamic websites and efficient management of smart homes, home networks, and homelab setups. Trust us to deliver seamless healthcare support and cutting-edge tech solutions.",
  title: "bexem LTD",
  ogImage: "bexem-og.jpg",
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
