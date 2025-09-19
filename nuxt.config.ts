import { defineNuxtConfig } from "nuxt/config";

export default defineNuxtConfig({
  devtools: { enabled: false },
  modules: ["@nuxtjs/tailwindcss", "@nuxt/image", "@clerk/nuxt"],

  // Clerk configuration - this is what @clerk/nuxt uses
  clerk: {
    publishableKey: process.env.NUXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
    clerkJSUrl: process.env.NUXT_PUBLIC_CLERK_JS_URL,
    clerkJSVariant: "headless", // This causes the control component issues
    domain: process.env.NUXT_PUBLIC_CLERK_DOMAIN,
    signInUrl: "/",
    signUpUrl: "/",
    afterSignInUrl: "/dashboard",
    afterSignUpUrl: "/verify-email",
    afterSignOutUrl: "/",
    // Fix cookie handling for server-side auth
    cookieSettings: {
      sessionToken: {
        name: "__clerk_session_token",
        httpOnly: false, // Allow client-side access
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
      },
    },
  },

  // Server-side config
  runtimeConfig: {
    clerkSecretKey: process.env.NUXT_CLERK_SECRET_KEY,
  },

  // Force client-only rendering for clerk pages
  routeRules: {
    "/dashboard": { ssr: false },
    "/": { ssr: false },
  },

  compatibilityDate: "2025-05-15",
});
