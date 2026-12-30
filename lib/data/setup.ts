import { istToUtc } from "../booking/time";
import { db } from "../db";

export async function getSetup(businessId: string, today: string) {
  const [services, staff] = await Promise.all([
    db.service.findMany({ where: { businessId, active: true }, orderBy: { name: "asc" } }),
    db.staff.findMany({
      where: { businessId, active: true },
      include: {
        services: { where: { businessId }, select: { serviceId: true } },
        workingHours: { where: { businessId } },
        timeOff: {
          where: { businessId, endAt: { gt: istToUtc(today, 0) } },
          orderBy: { startAt: "asc" },
        },
      },
      orderBy: { name: "asc" },
    }),
  ]);
  return { services, staff };
}

export type Setup = Awaited<ReturnType<typeof getSetup>>;
export type SetupService = Setup["services"][number];
export type SetupStaff = Setup["staff"][number];
