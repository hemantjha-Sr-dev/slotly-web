import { db } from "./db";

// Until login exists, there is one salon: the seeded one.
export const DEMO_BUSINESS_ID = "biz_demo";

export async function getCurrentBusiness() {
  const business = await db.business.findUnique({ where: { id: DEMO_BUSINESS_ID } });
  if (!business) throw new Error("Salon not found. Run: npm run db:seed");
  return business;
}
