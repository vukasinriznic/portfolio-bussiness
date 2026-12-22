export const CV_PATH = "/Vukasin_Riznic_CV.pdf";

export const navLinks = [
  { label: "Projects", href: "#work" },
  { label: "Stack", href: "#services" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

export const socialLinks = [
  { label: "Download CV", href: CV_PATH, icon: "download" },
  {
    label: "Phone",
    href: "tel:+381655339481",
    icon: "phone",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/vukasinriznic/",
    icon: "linkedin",
  },
  { label: "GitHub", href: "https://github.com/vukasinriznic", icon: "github" },
] as const;
