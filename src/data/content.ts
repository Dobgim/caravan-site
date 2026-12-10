// Seed content for demo mode. With Supabase connected, reviews and gallery are managed in /admin.
import type { GalleryItem, Review } from "../lib/types";
const reviewSeed = [
  { name: "Claire H.", town: "Harrogate", rating: 5, text: "Smooth from first call to delivery. The caravan was exactly as described." },
  { name: "Mark & Jo", town: "Bristol", rating: 5, text: "Honest advice, no pressure. Handover took an hour and covered everything." },
  { name: "David P.", town: "Leeds", rating: 5, text: "Fair part-exchange price and the van arrived spotless." },
  { name: "Sophie R.", town: "Norwich", rating: 4, text: "Great choice of stock. Delivery was a day late but they kept us updated." },
  { name: "Gareth W.", town: "Cardiff", rating: 5, text: "First caravan for us. They talked us through towing limits properly." },
  { name: "Helen M.", town: "York", rating: 5, text: "Habitation check report was detailed and the damp readings were spot on." },
  { name: "Tom & Aisha", town: "Manchester", rating: 5, text: "Sold our old van to them in a day. Quick payment, easy process." },
  { name: "Ian S.", town: "Kendal", rating: 5, text: "Friendly team who clearly love caravanning. Would buy again." },
];

export const services = [
  { key: "px", title: "Part Exchange", text: "Trade in your current caravan against any van in stock.", image: "/images/commonswood.jpg" },
  { key: "buy", title: "We Buy Caravans", text: "Quick valuation and same-day payment for good touring caravans.", image: "/images/tewkesbury.jpg" },
  { key: "delivery", title: "Nationwide Delivery", text: "Delivered and pitched anywhere in mainland UK.", image: "/images/a887.jpg" },
  { key: "hab", title: "Habitation Checks", text: "Full gas, electrical and damp checks with a written report.", image: "/images/kampa.jpg" },
  { key: "service", title: "Servicing & Repairs", text: "Brakes, bearings, damp repairs and accessory fitting.", image: "/images/caravana.jpg" },
  { key: "storage", title: "Secure Storage", text: "Gated, monitored storage on hardstanding.", image: "/images/holidaypark.jpg" },
];

const gallerySeed = [
  { src: "/images/quasar3.jpg", caption: "Lunar Quasar", tag: "Stock" },
  { src: "/images/ingleborough.jpg", caption: "Yorkshire Dales", tag: "Places" },
  { src: "/images/kampa.jpg", caption: "Pitched with awning", tag: "On site" },
  { src: "/images/sennen.jpg", caption: "Cornish coast", tag: "Places" },
  { src: "/images/egirdir1.jpg", caption: "Light tow adventures", tag: "On the road" },
  { src: "/images/camelford.jpg", caption: "Club site, Cornwall", tag: "On site" },
  { src: "/images/bowmere-front.jpg", caption: "Bowmere 4-Berth", tag: "Stock" },
  { src: "/images/swaledale.jpg", caption: "Swaledale roads", tag: "Places" },
  { src: "/images/glamping.jpg", caption: "Summer pitch", tag: "On site" },
  { src: "/images/a887.jpg", caption: "Highland touring", tag: "On the road" },
  { src: "/images/quasar1.jpg", caption: "Quasar rear view", tag: "Stock" },
  { src: "/images/tintagel.jpg", caption: "Tintagel", tag: "Places" },
  { src: "/images/bmw.jpg", caption: "Motorway ready", tag: "On the road" },
  { src: "/images/tewkesbury.jpg", caption: "Riverside site", tag: "On site" },
  { src: "/images/lewes.jpg", caption: "1970s classic", tag: "Stock" },
  { src: "/images/dales-nov.jpg", caption: "November morning", tag: "Places" },
];

export const reviews: Review[] = reviewSeed.map((r, i) => ({ ...r, id: `review-${i + 1}`, approved: true }));
export const gallery: GalleryItem[] = gallerySeed.map((g, i) => ({ ...g, id: `gallery-${i + 1}`, sort: i + 1 }));
