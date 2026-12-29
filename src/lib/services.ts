export type WeddingService = {
  id: string;
  category: string;
  name: string;
  location: string;
  vendor: string;
  initials: string;
  price: string;
  image: string;
  featured?: boolean;
};

export const featuredServices: WeddingService[] = [
  {
    id: "lumiere-editorial-film-photo",
    category: "Photography",
    name: "Lumiere Editorial Film & Photo",
    location: "Napa Valley, CA",
    vendor: "Clara Vance Studio",
    initials: "CV",
    price: "$3,850",
    image:
      "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "villa-aurelia-historic-courtyard",
    category: "Venues",
    name: "Villa Aurelia Historic Courtyard",
    location: "Santa Barbara, CA",
    vendor: "Alina Estates",
    initials: "AE",
    price: "$8,500",
    image:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },
  {
    id: "atelier-botanica-bespoke-florals",
    category: "Decoration",
    name: "Atelier Botanica Bespoke Florals",
    location: "San Francisco, CA",
    vendor: "Marcel Thomas Design",
    initials: "MT",
    price: "$2,900",
    image:
      "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "saffron-sage-fine-catering",
    category: "Catering",
    name: "Saffron & Sage Fine Catering",
    location: "Carmel-by-the-Sea, CA",
    vendor: "Laurent Culinary",
    initials: "LC",
    price: "$4,600",
    image:
      "https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "soleil-bridal-hair-makeup",
    category: "Makeup",
    name: "Soleil Bridal Hair & Makeup",
    location: "Los Angeles, CA",
    vendor: "Camille Cho Beauty",
    initials: "CC",
    price: "$1,450",
    image:
      "https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "maison-celine-bridal-atelier",
    category: "Wedding Fashion",
    name: "Maison Celine Bridal Atelier",
    location: "New York, NY",
    vendor: "Maison Celine",
    initials: "MC",
    price: "$3,200",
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
