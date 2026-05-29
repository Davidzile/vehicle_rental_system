"use server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { registerSchema } from "@/lib/zod-schemas";
import { redirect } from "next/navigation";

export async function signUpAction(prevState: any, formData: FormData) {
  // 1. Extract data
  const data = Object.fromEntries(formData.entries());
  
  // 2. Validate with Zod
  const validated = registerSchema.safeParse(data);
  
  if (!validated.success) {
    return { 
      errors: z.flattenError(validated.error).fieldErrors,
      message: "Please correct the highlighted errors and try again."
    };
  }

  const { name,email,phone,password } = validated.data;

  try {
    await auth.api.signUpEmail({
      body: { name,email,phone,password },
    });
  } catch (error: any) {
    if (error.digest?.includes('NEXT_REDIRECT')) throw error;
      // Check for "User already exists" from Better Auth
      if (error.code === "USER_ALREADY_EXISTS" || error.message?.includes("already exists")) {
      return { 
        message: "This email is already registered in system .",
        errors: { email: ["Choose a different email or try logging in."] }
      };
    }
    return { 
      message: error.message || "An unexpected error occurred." 
    };
  }

  redirect("/auth/login");
}