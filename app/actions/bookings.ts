"use server";

import { prisma } from "@/lib/prisma";

export async function fetchBookingsAction() {
  return prisma.booking.findMany({
    orderBy: { startDate: "desc" },
    include: {
      asset: true,
      user: true,
    },
  });
}

export async function fetchBookingByIdAction(id: number) {
  return prisma.booking.findUnique({
    where: { id },
    include: { asset: true, user: true },
  });
}
