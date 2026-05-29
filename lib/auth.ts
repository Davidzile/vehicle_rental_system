import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma"; // or "@better-auth/prisma-adapter"
import { prisma } from "./prisma";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "mysql",
  }),

  emailAndPassword: {
    enabled: true,
    // autoSignIn, minPasswordLength, etc. as needed
  },

  baseURL: process.env.BETTER_AUTH_URL, 
    
  user: {
    additionalFields: {
      phone: {
        type: "string",
        required: true, // or false if optional
        // input: true, // if you want it in signUp form
      },
      role: {
        type: "string",
        defaultValue: "CUSTOMER",
        // required: false,
        // input: false, // hide from signUp if it's admin-only
      },
    },
  },

  // Optional: session customization
  // session: { ... }
});

export type Auth = typeof auth;