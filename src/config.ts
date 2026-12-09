// ---------------------------------------------------------------
//  BUSINESS DETAILS - replace every placeholder below before launch
// ---------------------------------------------------------------
export const SITE = {
  name: "Roamwell Caravans",
  tagline: "Quality used touring caravans",
  // Orders, enquiries and part-exchange forms are emailed here.
  // The first order sent triggers a one-time activation email from FormSubmit.co - click it once.
  orderEmail: "orders@example.co.uk",
  phone: "01234 567890",
  phoneHref: "+441234567890",
  whatsapp: "", // e.g. "447700900123" - leave empty to hide
  address: ["Unit 4, Meadow Lane Business Park", "Your Town", "AB1 2CD"],
  hours: [
    ["Mon - Fri", "9:00 - 17:30"],
    ["Saturday", "9:00 - 16:00"],
    ["Sunday", "By appointment"],
  ] as [string, string][],
  companyNo: "", // e.g. "Registered in England & Wales No. 01234567"
  mapQuery: "Yorkshire Dales", // used for the embedded map on the Contact page
  deliveryNote: "Nationwide delivery available",
};

export const formatGBP = (n: number) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 }).format(n);
