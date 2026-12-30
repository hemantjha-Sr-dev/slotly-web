"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { addDays, istToUtc } from "@/lib/booking/time";
import { getCurrentBusiness } from "@/lib/business";
import { db } from "@/lib/db";

export type SaveResult = { ok: true } | { ok: false; message: string };

const fail = (error: z.ZodError): SaveResult => ({ ok: false, message: error.issues[0].message });
const done = (): SaveResult => {
  revalidatePath("/", "layout");
  return { ok: true };
};

const serviceSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Enter a name"),
  durationMin: z.number().int().min(15, "At least 15 minutes").max(720).multipleOf(15, "Use steps of 15 minutes"),
  price: z.number().int("Whole rupees only").min(0, "Price can't be negative"),
});

export async function saveService(input: z.input<typeof serviceSchema>): Promise<SaveResult> {
  const { id: businessId } = await getCurrentBusiness();
  const parsed = serviceSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error);
  const { id, ...data } = parsed.data;
  if (id) await db.service.updateMany({ where: { id, businessId }, data });
  else await db.service.create({ data: { ...data, businessId } });
  return done();
}

const range = z
  .object({ weekday: z.number().int().min(0).max(6), startMin: z.number().int().min(0), endMin: z.number().int().max(1440) })
  .refine((r) => r.endMin > r.startMin, "Closing time must be after opening time");

const staffSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Enter a name"),
  serviceIds: z.array(z.string()),
  hours: z.array(range),
  daysOff: z.array(z.iso.date()),
  removedTimeOffIds: z.array(z.string()),
});

export async function saveStaff(input: z.input<typeof staffSchema>): Promise<SaveResult> {
  const { id: businessId } = await getCurrentBusiness();
  const parsed = staffSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error);
  const { id, name, serviceIds, hours, daysOff, removedTimeOffIds } = parsed.data;
  if (id && !(await db.staff.findFirst({ where: { id, businessId } }))) {
    return { ok: false, message: "Staff member not found." };
  }

  await db.$transaction(async (tx) => {
    const staffId = id ?? (await tx.staff.create({ data: { businessId, name } })).id;
    await tx.staff.updateMany({ where: { id: staffId, businessId }, data: { name } });
    await tx.staffService.deleteMany({ where: { businessId, staffId } });
    await tx.staffService.createMany({
      data: serviceIds.map((serviceId) => ({ businessId, staffId, serviceId })),
    });
    await tx.workingHours.deleteMany({ where: { businessId, staffId } });
    await tx.workingHours.createMany({ data: hours.map((h) => ({ ...h, businessId, staffId })) });
    await tx.timeOff.deleteMany({ where: { businessId, staffId, id: { in: removedTimeOffIds } } });
    await tx.timeOff.createMany({
      data: daysOff.map((date) => ({
        businessId,
        staffId,
        startAt: istToUtc(date, 0),
        endAt: istToUtc(addDays(date, 1), 0),
      })),
    });
  });
  return done();
}

const daysSchema = z.array(
  z.union([range, z.object({ weekday: z.number().int().min(0).max(6), closed: z.literal(true) })]),
);

/** Sets the given weekdays to the same hours for every staff member. */
export async function saveSalonHours(input: z.input<typeof daysSchema>): Promise<SaveResult> {
  const { id: businessId } = await getCurrentBusiness();
  const parsed = daysSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error);
  const staff = await db.staff.findMany({ where: { businessId, active: true }, select: { id: true } });

  await db.$transaction([
    db.workingHours.deleteMany({
      where: { businessId, weekday: { in: parsed.data.map((d) => d.weekday) }, staffId: { in: staff.map((s) => s.id) } },
    }),
    db.workingHours.createMany({
      data: parsed.data.flatMap((day) =>
        "closed" in day ? [] : staff.map((s) => ({ ...day, businessId, staffId: s.id })),
      ),
    }),
  ]);
  return done();
}
