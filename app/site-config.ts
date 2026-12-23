export const CONTACT = {
  email: "mahmoudouda.it@gmail.com",
  whatsapp: "https://wa.me/970567748014",
} as const;

export const SOCIAL_LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/mahmoud-ouda-it", icon: "linkedin-alt" },
  { label: "GitHub", href: "https://github.com/mahmoud20212", icon: "github-alt" },
  { label: "Instagram", href: "https://www.instagram.com/mahmoud_.dev/", icon: "instagram" },
] as const;

export const PAYMENT_METHODS = [
  { file: "paypal.svg", en: "PayPal", ar: "باي بال" },
  { file: "bop-app.png", en: "Bank of Palestine", ar: "بنك فلسطين" },
  { file: "palpay.png", en: "PalPay", ar: "بال بي" },
  { file: "jawwal.png", en: "Jawwal Pay", ar: "جوال باي" },
] as const;
