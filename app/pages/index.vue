<template>
  <div class="min-h-screen bg-gray-50 flex items-center justify-center">
    <div class="max-w-md w-full space-y-8">
      <div>
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Clerk Control Components Test
        </h2>
        <p class="mt-2 text-center text-sm text-gray-600">
          Simple test of SignedIn/SignedOut components
        </p>
      </div>

      <!-- Simple control component test -->
      <ClerkLoading>
        <div class="text-center p-4">Loading authentication...</div>
      </ClerkLoading>

      <ClerkLoaded>
        <div class="space-y-4">
          <!-- Debug Info -->
          <div class="bg-gray-100 p-4 rounded text-sm">
            <p>
              <strong>useUser:</strong> isLoaded = {{ isLoaded }}, isSignedIn =
              {{ isSignedIn }}
            </p>
            <p>
              <strong>useAuth:</strong> userId = {{ userId || "null" }},
              isSignedIn = {{ authIsSignedIn }}
            </p>
            <p>
              <strong>Issue:</strong> Control components use useAuth() which
              returns userId: null with headless variant
            </p>
          </div>

          <!-- Manual conditional rendering (workaround for headless variant) -->
          <div v-if="isLoaded && isSignedIn && user">
            <div
              class="bg-green-100 border border-green-400 text-green-700 p-4 rounded"
            >
              <h3 class="font-bold">✅ Manual Auth Check Works!</h3>
              <p>
                Welcome,
                {{
                  user?.firstName || user?.emailAddresses?.[0]?.emailAddress
                }}!
              </p>
              <p class="text-sm">User ID: {{ user?.id }}</p>
              <p class="text-xs text-green-600 mt-2">
                Note: Using manual conditional rendering because control
                components don't work with headless variant
              </p>

              <!-- Navigation Links -->
              <div class="mt-6 space-y-3">
                <h4 class="font-semibold text-gray-900">Test Pages:</h4>
                <div class="grid grid-cols-1 gap-2">
                  <NuxtLink
                    to="/dashboard"
                    class="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 text-center transition-colors"
                  >
                    📊 Dashboard (Client-side)
                  </NuxtLink>
                  <NuxtLink
                    to="/ssr-dashboard"
                    class="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 text-center transition-colors"
                  >
                    🖥️ SSR Dashboard (Server-side)
                  </NuxtLink>
                </div>
              </div>

              <!-- Test server-side auth -->
              <div class="mt-6 space-y-3">
                <h4 class="font-semibold text-gray-900">
                  Authentication Tests:
                </h4>

                <div
                  class="bg-yellow-50 border border-yellow-200 rounded p-3 text-sm"
                >
                  <p><strong>Issue Demonstration:</strong></p>
                  <p>
                    • <strong>Client-to-Server:</strong> Manual token passing →
                    ✅ Works
                  </p>
                  <p>
                    • <strong>SSR:</strong> Server sets cookie then
                    authenticates → ✅ Works
                  </p>
                  <p>
                    • <strong>Problem:</strong> Headless variant doesn't set
                    cookies automatically
                  </p>
                </div>

                <button
                  @click="testServerAuth"
                  :disabled="serverLoading"
                  class="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                >
                  {{
                    serverLoading ? "Testing..." : "Test Client-to-Server Auth"
                  }}
                </button>

                <button
                  @click="testSSRAuth"
                  :disabled="ssrLoading"
                  class="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                >
                  {{
                    ssrLoading
                      ? "Testing..."
                      : "Test SSR Auth (Server Sets Cookie)"
                  }}
                </button>

                <div
                  v-if="serverResponse"
                  class="mt-2 p-2 bg-green-100 rounded text-sm"
                >
                  <strong>Client-to-Server Auth:</strong>
                  <pre class="mt-1">{{
                    JSON.stringify(serverResponse, null, 2)
                  }}</pre>
                </div>

                <div
                  v-if="ssrResponse"
                  class="mt-2 p-2 bg-green-100 rounded text-sm"
                >
                  <strong>SSR Auth (Server Sets Cookie):</strong>
                  <pre class="mt-1">{{
                    JSON.stringify(ssrResponse, null, 2)
                  }}</pre>
                </div>
              </div>
            </div>
          </div>

          <div v-else-if="isLoaded && !isSignedIn">
            <div
              class="bg-blue-100 border border-blue-400 text-blue-700 p-4 rounded mb-4"
            >
              <h3 class="font-bold">🔒 Manual Auth Check - Not Signed In</h3>
              <p>Please sign in to continue</p>
            </div>

            <!-- Auth Forms -->
            <div>
              <LoginForm
                v-if="showSignUp === false"
                @switch-to-sign-up="showSignUp = true"
              />
              <SignUpForm v-else @switch-to-sign-in="showSignUp = false" />
            </div>
          </div>

          <!-- Control Components Test -->
          <div class="mt-4 p-4 border border-yellow-300 bg-yellow-50 rounded">
            <h4 class="font-bold text-yellow-800">Control Components Test:</h4>
            <p class="text-sm text-yellow-700 mb-2">
              Issue: Control components don't work with headless variant
              (useAuth() returns userId: null)
            </p>
            <SignedIn>
              <div class="text-green-600">✅ SignedIn component rendered</div>
            </SignedIn>
            <SignedOut>
              <div class="text-blue-600">🔒 SignedOut component rendered</div>
            </SignedOut>
          </div>
        </div>
      </ClerkLoaded>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * Simple test of Clerk control components
 */
import { onMounted, ref, watch } from "vue";
import { useUser, useAuth, useClerk } from "@clerk/vue";
import { useHead } from "nuxt/app";
// Import control components manually since headless variant doesn't auto-import them
import { SignedIn, SignedOut, ClerkLoaded, ClerkLoading } from "@clerk/vue";
// Import auth forms
import LoginForm from "../components/LoginForm.vue";
import SignUpForm from "../components/SignUpForm.vue";

// Meta tags
useHead({
  title: "Clerk Control Components Test",
  meta: [
    {
      name: "description",
      content: "Simple test of Clerk control components",
    },
  ],
});

// Use Clerk composables directly
const { user, isSignedIn, isLoaded } = useUser();

// Also test useAuth to see what the control components see
const { userId, sessionId, isSignedIn: authIsSignedIn } = useAuth();

// Get Clerk instance for token access
const clerk = useClerk();

// UI state
const showSignUp = ref(false);
const serverLoading = ref(false);
const serverResponse = ref<any>(null);
const ssrLoading = ref(false);
const ssrResponse = ref<any>(null);

// Debug auth state
onMounted(() => {
  console.log("🔍 Auth state:", {
    isLoaded: isLoaded.value,
    isSignedIn: isSignedIn.value,
    userId: userId.value,
    user: user.value,
  });
});

/**
 * Test client-to-server authentication
 * Demonstrates that manual token passing works with headless variant
 */
const testServerAuth = async () => {
  serverLoading.value = true;
  serverResponse.value = null;

  try {
    console.log("🔄 Testing server-side auth...");

    // Get the token from Clerk
    const token = await clerk.value?.session?.getToken();

    console.log("🔑 Client token:", token ? "Found" : "Not found");

    // Make the API call with the token
    const response = await $fetch("/api/server-user", {
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {},
    });

    serverResponse.value = response;
    console.log("✅ Server-side auth successful:", response);
  } catch (error: any) {
    console.error("❌ Server-side auth failed:", error);
    serverResponse.value = {
      error: error.message || "Server-side auth failed",
      status: error.status || "Unknown",
    };
  } finally {
    serverLoading.value = false;
  }
};

/**
 * Test SSR authentication by having server set the cookie
 * Demonstrates that SSR works when cookies are properly set
 */
const testSSRAuth = async () => {
  ssrLoading.value = true;
  ssrResponse.value = null;

  try {
    console.log("🔄 Testing SSR authentication with server-set cookie...");

    // Step 1: Get token from client
    const token = await clerk.value?.session?.getToken();
    if (!token) {
      throw new Error("No client token available");
    }

    // Step 2: Have server set the session cookie
    console.log("🍪 Setting session cookie via server...");
    const setCookieResponse = await $fetch("/api/set-session-cookie", {
      method: "POST",
      query: { token },
    });

    console.log("✅ Cookie set:", setCookieResponse);

    // Step 3: Test SSR authentication (server should now find the cookie)
    console.log("🔄 Testing SSR auth with cookie...");
    const response = await $fetch("/api/server-user", {
      // No Authorization header - relying on cookie
    });

    ssrResponse.value = {
      cookieSet: setCookieResponse,
      ssrAuth: response,
      success: true,
      nextStep: "Now try visiting /ssr-dashboard - it should work!",
    };
    console.log("✅ SSR auth successful with server-set cookie:", response);
  } catch (error: any) {
    console.error("❌ SSR auth failed:", error);
    ssrResponse.value = {
      error: error.message || "SSR authentication failed",
      status: error.status || "Unknown",
      note: "This shows the difference between manual cookie setting vs automatic cookie handling",
    };
  } finally {
    ssrLoading.value = false;
  }
};
</script>
