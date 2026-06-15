"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { hashPassword } from "better-auth/crypto";

export async function fetchOperatorsAction() {
  return prisma.operator.findMany({
    include: { currentAsset: true, user: { select: { email: true, image: true } } },
    orderBy: { dateJoined: "desc" },
  });
}

export async function createOperatorAction(data: {
  name: string;
  badgeId: string;
  status?: string;
  currentAssetId?: string | null;
}) {
  try {
    const operator = await prisma.operator.create({
      data: {
        name: data.name,
        badgeId: data.badgeId,
        status: data.status ?? undefined,
        currentAssetId: data.currentAssetId ?? undefined,
      },
    });
    return { success: true, operator };
  } catch (error) {
    console.error("Error creating operator:", error);
    return { success: false, error: "Failed to create operator" };
  }
}

export async function createOperatorWithAccountAction(data: {
  name: string;
  email: string;
  password: string;
  phone: string;
  badgeId: string;
  nationalId?: string;
  licenseNumber?: string;
  licenseExpiry?: string;
  experienceYears?: number;
  emergencyContact?: string;
  emergencyPhone?: string;
  address?: string;
  status?: string;
}) {
  try {
    // Check if email already exists
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      return { success: false, error: "An account with this email already exists" };
    }

    // Create the user account via better-auth (CSRF is bypassed for server-side calls)
    const signUpResult = await auth.api.signUpEmail({
      body: {
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone,
      },
    });

    if (!signUpResult?.user?.id) {
      return { success: false, error: "Failed to create user account" };
    }

    const userId = signUpResult.user.id;

    // Force role to OPERATOR (bypass auth input restrictions)
    await prisma.user.update({ where: { id: userId }, data: { role: "OPERATOR" } });

    // Create linked Operator record
    const operator = await prisma.operator.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        badgeId: data.badgeId,
        nationalId: data.nationalId ?? undefined,
        licenseNumber: data.licenseNumber ?? undefined,
        licenseExpiry: data.licenseExpiry ? new Date(data.licenseExpiry) : undefined,
        experienceYears: data.experienceYears ?? undefined,
        emergencyContact: data.emergencyContact ?? undefined,
        emergencyPhone: data.emergencyPhone ?? undefined,
        address: data.address ?? undefined,
        status: data.status ?? "OFF_DUTY",
        userId,
      },
    });

    return { success: true, operator };
  } catch (error) {
    console.error("Error creating operator with account:", error);
    const msg = error instanceof Error ? error.message : "Failed to create operator";
    return { success: false, error: msg };
  }
}

export async function getMyOperatorAction() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user) return { success: false, operator: null };

    const operator = await prisma.operator.findUnique({
      where: { userId: session.user.id },
      include: { currentAsset: true },
    });

    return { success: true, operator };
  } catch (error) {
    console.error("Error fetching my operator:", error);
    return { success: false, operator: null };
  }
}

export async function assignAssetToOperatorAction(operatorId: number | string, assetId: string) {
  try {
    const opId = typeof operatorId === "string" ? parseInt(operatorId, 10) : operatorId;

    const results = await prisma.$transaction([
      prisma.operator.updateMany({ where: { currentAssetId: assetId }, data: { currentAssetId: null } }),
      prisma.operator.update({ where: { id: opId }, data: { currentAssetId: assetId } }),
    ]);

    const updated = await prisma.operator.findUnique({ where: { id: opId }, include: { currentAsset: true } });
    return { success: true, operator: updated };
  } catch (error) {
    console.error("Error assigning asset to operator:", error);
    return { success: false, error: "Failed to assign asset" };
  }
}

export async function updateOperatorAction(
  id: number | string,
  data: { name?: string; status?: string; currentAssetId?: string | null }
) {
  try {
    const opId = typeof id === "string" ? parseInt(id, 10) : id;
    const updated = await prisma.operator.update({ where: { id: opId }, data });
    return { success: true, operator: updated };
  } catch (error) {
    console.error("Error updating operator:", error);
    return { success: false, error: "Failed to update operator" };
  }
}

export async function updateOperatorStatusAction(id: number | string, status: string) {
  try {
    const opId = typeof id === "string" ? parseInt(id, 10) : id;
    const updated = await prisma.operator.update({ where: { id: opId }, data: { status } });
    return { success: true, operator: updated };
  } catch (error) {
    console.error("Error updating operator status:", error);
    return { success: false, error: "Failed to update status" };
  }
}

export async function deleteOperatorAction(id: number | string) {
  try {
    const opId = typeof id === "string" ? parseInt(id, 10) : id;
    const op = await prisma.operator.findUnique({ where: { id: opId }, select: { userId: true } });
    await prisma.operator.delete({ where: { id: opId } });
    if (op?.userId) {
      await prisma.user.delete({ where: { id: op.userId } });
    }
    return { success: true };
  } catch (error) {
    console.error("Error deleting operator:", error);
    return { success: false, error: "Failed to delete operator" };
  }
}

export async function resetOperatorPasswordAction(userId: string, newPassword: string) {
  try {
    const hashed = await hashPassword(newPassword);
    await prisma.account.updateMany({
      where: { userId, providerId: "credential" },
      data: { password: hashed },
    });
    return { success: true };
  } catch (error) {
    console.error("Error resetting password:", error);
    return { success: false, error: "Failed to reset password" };
  }
}

export async function updateMyStatusAction(status: "ON_DUTY" | "OFF_DUTY") {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user) return { success: false, error: "Not authenticated" };

    const operator = await prisma.operator.findUnique({
      where: { userId: session.user.id },
    });
    if (!operator) return { success: false, error: "Operator not found" };

    const updated = await prisma.operator.update({
      where: { id: operator.id },
      data: { status },
    });
    return { success: true, operator: updated };
  } catch (error) {
    console.error("Error updating own status:", error);
    return { success: false, error: "Failed to update status" };
  }
}
