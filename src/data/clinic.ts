export const clinic = {
  name: "Vera Dent",
  doctor: "Dr. Hammersberg Vera",
  phone: "+36 1 369 7871",
  mobile: "+36 30 790 5371",
  email: "veradentfogaszat@gmail.com",
  street: "Nyár utca 11., fsz. 1.",
  city: "1043 Budapest",
  short: "Újpest, Nyár utca 11.",
  tax: "55908331-1-41",
  geo: { lat: 47.557116, lng: 19.092275 },
  map: "https://www.google.com/maps/search/?api=1&query=47.557116%2C19.092275&query_place_id=ChIJ-xxdDEraQUcR_koKRDo42F4",
  facebook: "https://www.facebook.com/p/VERA-DENT-Dr-Hammersberg-Vera-Fogszakorvos-100041431398186/",
} as const;

export const tel = (n: string) => `tel:${n.replace(/\s/g, "")}`;
