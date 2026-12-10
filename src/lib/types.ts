export type CaravanStatus = "available" | "reserved" | "sold" | "hidden";

export type Caravan = {
  id: string;
  slug: string;
  name: string;
  year: number;
  price: number;
  berths: number;
  layout: string;
  axle: "Single" | "Twin";
  length: string;
  mtplm: number; // kg
  condition: "Excellent" | "Very good" | "Good" | "Project";
  images: string[];
  focus?: string; // css object-position for the cover image
  summary: string;
  features: string[];
  badge?: string;
  status: CaravanStatus;
  featured?: boolean;
  sort: number;
  created_at?: string;
};

export type GalleryItem = { id: string; src: string; caption: string; tag: string; sort: number; created_at?: string };

export type Review = { id: string; name: string; town: string; rating: number; text: string; approved: boolean; created_at?: string };

export type OrderStatus = "new" | "contacted" | "paid" | "completed" | "cancelled";
export type Order = {
  id: string;
  ref: string;
  name: string;
  email: string;
  phone: string;
  postcode: string;
  fulfilment: string;
  payment: string;
  items: { id: string; name: string; year: number; price: number }[];
  total: number;
  notes: string;
  status: OrderStatus;
  created_at?: string;
};

export type EnquiryStatus = "new" | "read" | "replied";
export type Enquiry = {
  id: string;
  type: string; // Contact, Valuation, Review
  name: string;
  email: string;
  phone: string;
  data: Record<string, string>;
  status: EnquiryStatus;
  created_at?: string;
};

export type Settings = {
  name: string;
  orderEmail: string;
  phone: string;
  whatsapp: string;
  address: string[];
  hours: [string, string][];
  companyNo: string;
  mapQuery: string;
  deliveryNote: string;
};

export type Tables = {
  caravans: Caravan;
  gallery: GalleryItem;
  reviews: Review;
  orders: Order;
  enquiries: Enquiry;
};
export type TableName = keyof Tables;

export const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 70) || "caravan";
