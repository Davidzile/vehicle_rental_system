"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { hashPassword } from "better-auth/crypto";

async function requireRole(...roles: string[]) {
  const session = await auth.api.getSession({ headers: await headers() });
  const role = (session?.user as any)?.role as string | undefined;
  if (!session?.user || !roles.includes(role ?? "")) {
    throw new Error("Unauthorized");
  }
  return session;
}

export async function fetchUsersAction() {
  await requireRole("ADMIN", "MANAGER");
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true, name: true, email: true, phone: true,
      role: true, emailVerified: true, createdAt: true, image: true,
    },
  });
  return users;
}

export async function updateUserRoleAction(userId: string, role: string) {
  await requireRole("ADMIN");
  return prisma.user.update({ where: { id: userId }, data: { role } });
}

export async function deleteUserAction(userId: string) {
  await requireRole("ADMIN");
  return prisma.user.delete({ where: { id: userId } });
}

export async function updateProfileAction(data: { name?: string; phone?: string; imageUrl?: string }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new Error("Not authenticated");
  const { imageUrl, ...rest } = data;
  return prisma.user.update({
    where: { id: session.user.id },
    data: { ...rest, ...(imageUrl !== undefined ? { image: imageUrl } : {}) },
  });
}

export async function fetchMyBookingsAction() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return [];
  return prisma.booking.findMany({
    where: { userId: session.user.id },
    include: { asset: { include: { branch: true } } },
    orderBy: { startDate: "desc" },
  });
}

export async function cancelBookingAction(bookingId: number) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return { success: false, error: "Not authenticated" };
  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, userId: session.user.id, status: "PENDING" },
  });
  if (!booking) return { success: false, error: "Booking not found or cannot be cancelled" };
  await prisma.booking.update({ where: { id: bookingId }, data: { status: "CANCELLED" } });
  return { success: true };
}

export async function createStaffUserAction(data: {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: "MANAGER" | "OPERATOR";
}) {
  await requireRole("ADMIN");
  await auth.api.signUpEmail({
    body: { name: data.name, email: data.email, phone: data.phone, password: data.password },
  });
  const user = await prisma.user.findUniqueOrThrow({ where: { email: data.email } });
  return prisma.user.update({ where: { id: user.id }, data: { role: data.role } });
}

export async function resetUserPasswordAction(userId: string, newPassword: string) {
  await requireRole("ADMIN");
  const hashed = await hashPassword(newPassword);
  await prisma.account.updateMany({
    where: { userId, providerId: "credential" },
    data: { password: hashed },
  });
  return { success: true };
}

export async function fetchMyStatsAction() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return null;
  const [total, active, spent] = await Promise.all([
    prisma.booking.count({ where: { userId: session.user.id } }),
    prisma.booking.count({ where: { userId: session.user.id, status: { in: ["PENDING", "CONFIRMED"] } } }),
    prisma.booking.aggregate({ where: { userId: session.user.id }, _sum: { totalPrice: true } }),
  ]);
  const recentBookings = await prisma.booking.findMany({
    where: { userId: session.user.id },
    include: { asset: true },
    orderBy: { startDate: "desc" },
    take: 3,
  });
  return {
    totalBookings: total,
    activeBookings: active,
    totalSpent: spent._sum.totalPrice ?? 0,
    recentBookings,
    user: session.user,
  };
}
