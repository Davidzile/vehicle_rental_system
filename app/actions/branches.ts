"use server";

import { prisma } from "@/lib/prisma";

export async function fetchBranchesAction() {
  return prisma.branch.findMany({ orderBy: { name: "asc" } });
}
