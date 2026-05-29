"use server";

import { prisma } from "@/lib/prisma";

export async function updateBookingStatusAction(
  bookingId: number,
  status: "CONFIRMED" | "ACTIVE" | "PENDING" | "REJECTED" | "COMPLETED"
) {
  try {
    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: { status },
    });
    return { success: true, booking: updated };
  } catch (error) {
    console.error("Error updating booking status:", error);
    return { success: false, error: "Failed to update booking status" };
  }
}

export async function approveBookingAction(bookingId: number) {
  return updateBookingStatusAction(bookingId, "CONFIRMED");
}

export async function rejectBookingAction(bookingId: number) {
  return updateBookingStatusAction(bookingId, "REJECTED");
}
