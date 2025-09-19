<template>
  <div class="min-h-screen bg-gray-50">
    <div class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div class="px-4 py-6 sm:px-0">
        <div class="bg-white overflow-hidden shadow rounded-lg">
          <div class="px-4 py-5 sm:p-6">
            <h1 class="text-2xl font-bold text-gray-900 mb-6">SSR Dashboard</h1>

            <!-- Server-side auth result -->
            <div
              v-if="serverUser"
              class="bg-green-100 border border-green-400 text-green-700 p-4 rounded mb-4"
            >
              <h3 class="font-bold">
                ✅ Server-Side Authentication Successful
              </h3>
              <div class="mt-2 space-y-1">
                <p><strong>User ID:</strong> {{ serverUser.userId }}</p>
                <p><strong>Session ID:</strong> {{ serverUser.sessionId }}</p>
                <p><strong>Email:</strong> {{ serverUser.email }}</p>
                <p>
                  <strong>Name:</strong> {{ serverUser.firstName }}
                  {{ serverUser.lastName }}
                </p>
                <p><strong>Method:</strong> {{ serverUser.method }}</p>

                <!-- Clerk API User Details -->
                <div
                  v-if="serverUser.clerkUser"
                  class="mt-3 p-2 bg-green-50 rounded"
                >
                  <h4 class="font-semibold text-green-800">
                    Clerk API User Details:
                  </h4>
                  <p>
                    <strong>Full Name:</strong>
                    {{ serverUser.clerkUser.firstName }}
                    {{ serverUser.clerkUser.lastName }}
                  </p>
                  <p>
                    <strong>Email:</strong> {{ serverUser.clerkUser.email }}
                  </p>
                  <p>
                    <strong>Created:</strong>
                    {{
                      new Date(
                        serverUser.clerkUser.createdAt
                      ).toLocaleDateString()
                    }}
                  </p>
                  <p>
                    <strong>Last Sign In:</strong>
                    {{
                      new Date(
                        serverUser.clerkUser.lastSignInAt
                      ).toLocaleString()
                    }}
                  </p>
                </div>
              </div>
            </div>

            <div
              v-else
              class="bg-red-100 border border-red-400 text-red-700 p-4 rounded mb-4"
            >
              <h3 class="font-bold">❌ Server-Side Authentication Failed</h3>
              <p>{{ authError || "No user session found" }}</p>
              <div class="mt-2 p-2 bg-yellow-50 rounded text-sm">
                <p>
                  <strong>Note:</strong> This is expected with headless variant.
                  The session cookie isn't available during SSR.
                </p>
                <p>
                  Go back to the main page and click "Test SSR Auth (Server Sets
                  Cookie)" first, then return here.
                </p>
              </div>
            </div>

            <!-- Client-side auth state -->
            <div
              class="bg-blue-100 border border-blue-400 text-blue-700 p-4 rounded"
            >
              <h3 class="font-bold">Client-Side Auth State</h3>
              <div class="mt-2 space-y-1">
                <p><strong>isLoaded:</strong> {{ isLoaded }}</p>
                <p><strong>isSignedIn:</strong> {{ isSignedIn }}</p>
                <p>
                  <strong>User:</strong> {{ user ? "Present" : "Not present" }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUser } from "@clerk/vue";

// Page configuration for SSR
definePageMeta({
  ssr: true, // Enable SSR for this page
});

// Client-side auth state
const { user, isSignedIn, isLoaded } = useUser();

// Server-side data
const { data: serverAuth } = await useFetch("/api/server-user", {
  // This will run on the server during SSR
  server: true,
  // Don't run on client since we already have the data
  client: false,
});

// Extract server-side auth result
const serverUser = serverAuth.value?.success ? serverAuth.value.user : null;
const authError = serverAuth.value?.error || null;

// Meta tags
useHead({
  title: "SSR Dashboard - Clerk Auth",
  meta: [
    {
      name: "description",
      content: "Server-side rendered dashboard with Clerk authentication",
    },
  ],
});
</script>
