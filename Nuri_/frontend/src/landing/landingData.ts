export const BRAND = {
  name: "NURI",
  season: "Seoul Edit 26",
  currency: "$",
  freeShippingOver: 75,
  nav: ["Rail", "Lookbook", "Studio"],
};

export type Piece = {
  id: string;
  name: string;
  colour: string;
  kind: string;
  price: number;
  tint: string;
  fabric: string;
  fit: string;
  made: string;
  blurb: string;
  sizes: string[];
  soldOut?: string[];
};

const SIZES = ["XS", "S", "M", "L", "XL"];

export const PIECES: Piece[] = [
  { id: "02", name: "Seoul Hoodie", colour: "Oat", kind: "K-Fashion · Cozy", price: 120, tint: "#e6ddce", fabric: "Heavyweight cotton, 480 gsm", fit: "Relaxed Seoul street fit", made: "Seoul, KR", sizes: SIZES,
    blurb: "Heavyweight oat cotton from our Seongsu-dong edit with clean lines, a double-layer hood, and effortless everyday drape." },
  { id: "01", name: "Studio Shirt", colour: "Bone", kind: "K-Fashion · Shirting", price: 145, tint: "#e7e2d7", fabric: "Washed cotton twill, 340 gsm", fit: "Relaxed, easy layering", made: "Seoul, KR", sizes: SIZES, soldOut: ["XS"],
    blurb: "Cut like a minimalist Seoul jacket. Two utility chest pockets and brushed twill that pairs with every seasonal edit." },
  { id: "03", name: "Linen Shirt", colour: "Stone", kind: "K-Fashion · Daily", price: 110, tint: "#dededa", fabric: "Breathable washed linen", fit: "Straight, airy drape", made: "Busan, KR", sizes: SIZES, soldOut: ["XL"],
    blurb: "Stone-washed linen with a flat camp collar, curated for warm days, gallery walks, and effortless layering." },
  { id: "04", name: "Street Jacket", colour: "Olive", kind: "NURI Curated", price: 185, tint: "#dcdecf", fabric: "Garment-dyed cotton canvas", fit: "Regular, room for layers", made: "Seoul, KR", sizes: SIZES,
    blurb: "Garment-dyed olive canvas inspired by Hannam-dong street style. Three patch pockets and matte corozo buttons." },
  { id: "05", name: "Hannam Coat", colour: "Charcoal", kind: "K-Fashion · Edit", price: 420, tint: "#d9d7d4", fabric: "Brushed wool & cashmere", fit: "Long, tailored silhouette", made: "Seoul, KR", sizes: SIZES, soldOut: ["S"],
    blurb: "Minimalist Hannam-dong tailoring in brushed wool-cashmere. Pairs cleanly with NURI's curated K-beauty and lifestyle picks." },
  { id: "06", name: "Cable Knit", colour: "Navy", kind: "Autumn Edit", price: 165, tint: "#d8dbe1", fabric: "Fine lambswool, 5 gauge", fit: "Classic, ribbed hem", made: "Seoul, KR", sizes: SIZES,
    blurb: "Warm navy knitwear from our Seoul lifestyle edit, featuring textured cables built for crisp autumn evenings." },
  { id: "07", name: "Corduroy Jacket", colour: "Rust", kind: "Curated Edit", price: 160, tint: "#ecdbcd", fabric: "8-wale soft corduroy", fit: "Boxy, cropped length", made: "Seoul, KR", sizes: SIZES, soldOut: ["XS", "XL"],
    blurb: "Warm clay-toned corduroy echoing NURI's editorial palette. A signature piece in our curated storefront." },
  { id: "08", name: "Studio Bomber", colour: "Black", kind: "NURI Essentials", price: 210, tint: "#dcdbd9", fabric: "Matte recycled nylon", fit: "Classic, ribbed cuffs", made: "Seoul, KR", sizes: SIZES,
    blurb: "Sleek matte black outerwear from NURI's Seoul street collection, water-resistant with a hidden inside pocket." },
];

export const HERO = {
  title: ["Seoul,", "Curated"],
  line: "Discover Korean fashion, K-beauty essentials, and lifestyle picks in one curated store.",
};

export const TRY_ON = {
  eyebrow: "Curated by NURI",
  title: ["One Storefront,", "Every World..."],
  body: "Scroll to explore NURI's curated Korean world, from Seoul street fashion and K-beauty skincare to lifestyle essentials and culture.",
};

export const STREET = {
  image: "street.webp",
  title: ["Seoul, delivered", "to your door..."],
  piece: "05",
};

export const STUDIO = {
  image: "studio.webp",
  focus: { x: 0.42, y: 0.3 },
  title: ["Watch it.", "Shop it."],
  body: "NURI brings together Korean fashion, K-beauty skincare, lifestyle finds, and our K-pop & culture magazine in one curated destination.",
  piece: "07",
};

export const STRIP = {
  eyebrow: "Inside NURI",
  title: ["Beauty, fashion,", "and Seoul."],
  items: [
    { image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=900&h=1125&fit=crop", caption: "Seoul minimalist fashion", piece: "06" },
    { image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=900&h=1125&fit=crop", caption: "K-beauty glass skin picks", piece: "02" },
    { image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=900&h=1125&fit=crop", caption: "Curated lifestyle essentials", piece: "08" },
    { image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=900&h=1125&fit=crop", caption: "K-pop & idol culture magazine", piece: "03" },
    { image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900&h=1125&fit=crop", caption: "Global affiliate storefront", piece: null },
  ] as { image: string; caption: string; piece: string | null }[],
};

export const LOOKBOOK = {
  eyebrow: "Featured Edit · 01",
  title: ["Curated,", "not cluttered."],
  body: "Every product on NURI is hand-picked and routed to verified global retailers like Amazon that ship straight to your country.",
  image: "https://res.cloudinary.com/dhn92qb61/image/upload/v1796276669/nuri_model_gjyvrc.png",
  look: [{ id: "04", x: 64, y: 42 }],
};

export const PROMISES = [
  { n: "01", title: "Curated K-Beauty & Fashion", body: "Hand-picked Korean skincare, apparel, and lifestyle essentials sourced from trusted global retailers." },
  { n: "02", title: "Global Storefront", body: "Country-aware affiliate routing connects you directly with verified retailers that ship to your doorstep." },
  { n: "03", title: "Culture & Magazine", body: "Read NURI Magazine for the latest on K-pop, idol trends, Seoul hotspots, and style dispatches." },
];

export const FOOTER = {
  railLine: "Explore the NURI storefront edit",
  newsTitle: ["Join the NURI", "inner circle."],
  newsBody: "Weekly drops across K-beauty, Seoul fashion, lifestyle picks, and culture dispatches.",
  markImage: "strip-5.webp",
  columns: [
    { title: "Store", links: ["K-Fashion", "K-Beauty", "Skincare", "Lifestyle"] },
    { title: "Explore", links: ["Curated Reels", "NURI Magazine", "Seoul Places", "Top Picks"] },
    { title: "Support", links: ["Shipping", "Affiliates", "Privacy", "Contact"] },
  ],
  visit: { title: "NURI Studio", lines: ["Seoul · Global", "Curated K-Commerce", "& Culture Magazine"] },
  social: ["Instagram", "TikTok", "YouTube"],
  note: "NURI - Curated Korean Fashion, Beauty & Lifestyle.",
};
