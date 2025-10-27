// authClient.ts
import { oneTapClient, passkeyClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: "http://localhost:8787",
  fetchOptions: { credentials: "include" },
  plugins: [
    passkeyClient(),
    oneTapClient({
      clientId:
        "433295930479-l6fookp4iua0809ln69s9mo4h7qjrj9t.apps.googleusercontent.com",
      additionalOptions: {
        use_fedcm_for_prompt: true,
      },
      autoSelect: true,
      cancelOnTapOutside: false,
      context: "signin",
      promptOptions: {
        baseDelay: 1000,
        maxAttempts: 1,
      },
    }),
  ],
});
