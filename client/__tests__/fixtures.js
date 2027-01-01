export const categories = [
  { id: "mezze", name: "مقبلات", note: "حاجات خفيفة" },
  { id: "grills", name: "مشويات", note: "على الفحم" },
];

export const dishes = [
  {
    id: "koshari",
    name: "Koshari",
    nameAr: "كشري",
    description: "أرز وعدس ومكرونة بالصلصة",
    price: 65,
    image: "/images/dishes/koshari.webp",
    category: "mezze",
    tags: ["نباتي"],
  },
  {
    id: "kofta-kebab",
    name: "Kofta & Kebab",
    nameAr: "كفتة وكباب",
    description: "مشوي على الفحم",
    price: 220,
    image: "/images/dishes/kofta-kebab.webp",
    category: "grills",
    tags: [],
  },
  {
    id: "tabbouleh",
    name: "Tabbouleh",
    nameAr: "تبولة",
    description: "بقدونس وبرغل وليمون",
    price: 45,
    image: "/images/dishes/tabbouleh.webp",
    category: "mezze",
    tags: ["نباتي"],
  },
];
