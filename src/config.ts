import type { Settings } from "./lib/types";

// ---------------------------------------------------------------
//  Default business details. Once the admin dashboard is connected
//  to Supabase you can change all of these at /admin/settings.
// ---------------------------------------------------------------
export const DEFAULT_SETTINGS: Settings = {
  name: "Affordable Caravans UK",
  // Orders and enquiries are emailed here (via FormSubmit.co - click its one-time activation email).
  orderEmail: "support@affordablecaravansuk.com",
  phone: "", // optional - leave empty to show WhatsApp only
  whatsapp: "07784255067", // UK mobile; leave empty to hide the WhatsApp button
  address: ["Unit 4, Meadow Lane Business Park", "Your Town", "AB1 2CD"],
  hours: [
    ["Mon - Fri", "9:00 - 17:30"],
    ["Saturday", "9:00 - 16:00"],
    ["Sunday", "By appointment"],
  ],
  companyNo: "",
  mapQuery: "Yorkshire Dales",
  deliveryNote: "Nationwide delivery available",
};

export const formatGBP = (n: number) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 }).format(n || 0);

/** "01234 567890" -> "+441234567890" for tel: links */
export const telHref = (phone: string) => {
  const d = phone.replace(/[^\d+]/g, "");
  return d.startsWith("0") ? `+44${d.slice(1)}` : d;
};
