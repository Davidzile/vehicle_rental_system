import { createAuthClient } from "better-auth/client";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { auth } from "./auth"; // your server auth instance

export const authClient = createAuthClient({
  // baseURL if needed for separate client/server
  plugins: [
    inferAdditionalFields<typeof auth>()
  ],
});

// Example usage: authClient.signUp.email now knows about phone & role