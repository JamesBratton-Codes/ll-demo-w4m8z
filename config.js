/* All editable content lives here. Edit, save, refresh. */
window.SITE_CONFIG = {
  brand: "#LiquidityLogic™",
  logo: "assets/icons/mark.svg",

  // <head> / SEO. Link previews read the tags written in index.html: change both together.
  meta: {
    title: "#LiquidityLogic™ | It's not Rocket Science",
    description: "Annual Logic Levels and multi-timeframe chart setups. Time and Price are Fractal. It's not Rocket Science. It's #LiquidityLogic™.",
    url: "https://jamesbratton-codes.github.io/ll-demo-w4m8z/",
    image: "https://jamesbratton-codes.github.io/ll-demo-w4m8z/assets/img/og-image.jpg",
    themeColor: "#050817",
    twitterHandle: "@LiquidityLogic"
  },

  eyebrow: "The sequence is the sequence 🌀",
  headline: "It's not Rocket Science...",
  headlineAccent: "It's #LiquidityLogic™",     // second line, set in gold
  tagline: "Always start with Annual Levels. Then watch how price dances.",

  cta:          { label: "Follow @LiquidityLogic", href: "https://x.com/LiquidityLogic" },
  secondaryCta: null,   // { label: "...", href: "..." } to show a second button

  // icon: "precision" or "time" (gold line icons drawn in assets/js/main.js), or leave it out
  mottos: [
    { text: "Unrivaled Precision",        icon: "precision" },
    { text: "Time and Price are Fractal", icon: "time" }
  ],

  socials: [
    { name: "X (@LiquidityLogic)", icon: "assets/icons/x.svg", url: "https://x.com/LiquidityLogic" }
  ],

  // Newest X post under the hero. The GitHub job keeps data/latest-post.json up to date.
  // Set to null to hide it.
  latestPost: { dataUrl: "data/latest-post.json", handle: "LiquidityLogic" },

  heroImage: "assets/img/drop-brain.webp",
  heroImageAlt: "A blue water drop falling toward a golden brain that sits on rippling water above candlestick charts",
  backdrop: "assets/img/ripple-banner.webp",

  disclaimer: "IMHO, FYI, FWIW: this is #TradingEducation, not financial advice. I'm showing you how I build my charts, not telling you what to buy or sell. Markets can and will take your money. Do your own homework.",
  footer: "© {year} #LiquidityLogic™"
};
