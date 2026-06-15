"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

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

export async function createBookingAction(data: {
  assetId: string;
  startDate: Date;
  endDate: Date;
  totalPrice: number;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return { success: false, error: "Not authenticated" };
  }

  try {
    const booking = await prisma.booking.create({
      data: {
        startDate: data.startDate,
        endDate: data.endDate,
        totalPrice: data.totalPrice,
        status: "PENDING",
        userId: session.user.id,
        assetId: data.assetId,
      },
    });
    return { success: true, booking };
  } catch (error) {
    console.error("Error creating booking:", error);
    return { success: false, error: "Failed to create booking" };
  }
}
