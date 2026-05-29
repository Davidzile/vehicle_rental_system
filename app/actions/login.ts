"use server";

import { auth } from "@/lib/auth";
// redirection is handled by the API route that calls this action

export async function signInAction(prevState: any, formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  try {
    // Better Auth handles finding the user and verifying the hashed password
    await auth.api.signInEmail({
      body: {
        email,
        password,
      },
    });
  } catch (error: any) {
    console.error("Login Error:", error);
    // Return the error to the frontend
    return { error: error.message || "Invalid email or password" };
  }

  // Return success so the caller (API route or server component) can redirect
  return { success: true };
} 