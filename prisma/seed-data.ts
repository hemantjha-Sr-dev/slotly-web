// Made-up data for development, loaded by prisma/seed.ts.
export const business = { id: "biz_demo", name: "Glow Studio Salon" };

export const services = [
  { id: "svc_haircut", name: "Haircut", durationMin: 30, price: 300 },
  { id: "svc_colour", name: "Hair Colour", durationMin: 90, price: 1800 },
  { id: "svc_facial", name: "Facial", durationMin: 60, price: 900 },
  { id: "svc_manicure", name: "Manicure", durationMin: 45, price: 500 },
  { id: "svc_threading", name: "Threading", durationMin: 15, price: 80 },
];

export const staff = [
  { id: "stf_priya", name: "Priya", serviceIds: ["svc_haircut", "svc_colour", "svc_threading"] },
  { id: "stf_neha", name: "Neha", serviceIds: ["svc_facial", "svc_manicure", "svc_threading"] },
  { id: "stf_imran", name: "Imran", serviceIds: ["svc_haircut", "svc_colour"] },
];

// Tuesday to Sunday, 10:00 to 20:00 IST. Closed on Mondays.
export const workingWeekdays = [0, 2, 3, 4, 5, 6];
export const workingHours = { startMin: 10 * 60, endMin: 20 * 60 };

// Placeholder phone numbers.
export const customers = [
  { id: "cus_aarti", name: "Aarti Sharma", phone: "+910000000001" },
  { id: "cus_rohit", name: "Rohit Verma", phone: "+910000000002" },
  { id: "cus_sana", name: "Sana Khan", phone: "+910000000003" },
  { id: "cus_meera", name: "Meera Iyer", phone: "+910000000004" },
  { id: "cus_karan", name: "Karan Malhotra", phone: "+910000000005" },
  { id: "cus_pooja", name: "Pooja Nair", phone: "+910000000006" },
];
