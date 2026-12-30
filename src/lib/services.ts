export type WeddingService = {
  id: string;
  category: string;
  name: string;
  location: string;
  vendor: string;
  initials: string;
  price: string;
  image: string;
  rating?: number;
  reviewCount?: number;
  featured?: boolean;
  gallery?: [string, string];
  details?: {
    coverage: string;
    description: string;
    additionalDescription: string;
    included: string[];
    vendorSince: string;
    vendorDescription: string;
    vendorStats: string;
  };
};

export const featuredServices: WeddingService[] = [
  {
    id: "lumiere-editorial-film-photo",
    category: "Photography",
    name: "Lumiere Editorial Film & Photo",
    location: "Dhaka, Bangladesh",
    vendor: "Clara Vance Studio",
    initials: "CV",
    price: "$3,850",
    rating: 4.9,
    reviewCount: 128,
    image:
      "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80",
    ],
    details: {
      coverage: "10 Hours Full-Day Coverage",
      description:
        "Lumiere Editorial Film & Photo blends timeless medium-format film with unobtrusive digital storytelling. Led by Clara Vance, our two-photographer team captures candid emotional moments, architectural venue details, and golden-hour portraits with luminous natural color.",
      additionalDescription:
        "Every commission includes a pre-wedding timeline consultation, an online high-resolution gallery delivered within four weeks, and archival fine-art print rights.",
      included: [
        "Two lead editorial photographers",
        "35mm & medium-format film rolls",
        "800+ curated & color-graded images",
        "48-hour sneak peek gallery",
      ],
      vendorSince: "Member since 2023 · Dhaka, Bangladesh",
      vendorDescription:
        "Published in leading wedding publications across Bangladesh, specializing in intimate estate weddings.",
      vendorStats: "48 Completed Weddings",
    },
  },
  {
    id: "villa-aurelia-historic-courtyard",
    category: "Venues",
    name: "Villa Aurelia Historic Courtyard",
    location: "Chattogram, Bangladesh",
    vendor: "Alina Estates",
    initials: "AE",
    price: "$8,500",
    rating: 4.9,
    reviewCount: 96,
    image:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },
  {
    id: "atelier-botanica-bespoke-florals",
    category: "Decoration",
    name: "Atelier Botanica Bespoke Florals",
    location: "Dhaka, Bangladesh",
    vendor: "Marcel Thomas Design",
    initials: "MT",
    price: "$2,900",
    rating: 4.8,
    reviewCount: 84,
    image:
      "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "saffron-sage-fine-catering",
    category: "Catering",
    name: "Saffron & Sage Fine Catering",
    location: "Sylhet, Bangladesh",
    vendor: "Laurent Culinary",
    initials: "LC",
    price: "$4,600",
    rating: 4.9,
    reviewCount: 72,
    image:
      "https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "soleil-bridal-hair-makeup",
    category: "Makeup",
    name: "Soleil Bridal Hair & Makeup",
    location: "Gazipur, Bangladesh",
    vendor: "Camille Cho Beauty",
    initials: "CC",
    price: "$1,450",
    rating: 4.8,
    reviewCount: 65,
    image:
      "https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "maison-celine-bridal-atelier",
    category: "Wedding Fashion",
    name: "Maison Celine Bridal Atelier",
    location: "Cox's Bazar, Bangladesh",
    vendor: "Maison Celine",
    initials: "MC",
    price: "$3,200",
    rating: 4.9,
    reviewCount: 57,
    image:
      "https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=800&q=80",
  },
];

export const serviceCategoryFilters = [
  { value: "Photography", label: "Photography & Videography" },
  { value: "Venues", label: "Wedding Venues" },
  { value: "Decoration", label: "Decoration & Florist" },
  { value: "Catering", label: "Catering Services" },
  { value: "Makeup", label: "Makeup & Styling" },
  { value: "Wedding Fashion", label: "Wedding Fashion" },
];
