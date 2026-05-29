"use server";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export async function logoutAction() {
  try {
    // Better Auth needs the headers to identify the session to kill
    await auth.api.signOut({
      headers: await headers(),
    });
  } catch (error) {
    console.error("Logout Error:", error);
  }

  // After logging out, send them back to the login page
  redirect("/auth/login");
}