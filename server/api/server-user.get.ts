/**
 * Server-side user verification and details fetching
 *
 * @description Demonstrates server-side authentication with @clerk/nuxt headless variant.
 * Verifies JWT token and fetches full user details from Clerk API.
 *
 * @example
 * GET /api/server-user
 *
 * @returns {Object} Authentication result with user details
 * @returns {boolean} success - Whether authentication succeeded
 * @returns {string} message - Success/error message
 * @returns {Object} user - User information from JWT token
 * @returns {Object} user.clerkUser - Full user details from Clerk API
 * @returns {string} method - Authentication method used
 * @returns {string} timestamp - Response timestamp
 *
 * @throws {401} When no authentication token found
 * @throws {500} When server configuration is invalid
 */
import { verifyToken, createClerkClient } from "@clerk/backend";
import { defineEventHandler, getCookie, getHeader, createError } from "h3";

export default defineEventHandler(async (event) => {
  try {
    // Manual token verification (getAuth is deprecated)
    console.log("🔄 Verifying token...");

    // Check for session cookie first (for SSR)
    const sessionCookie = getCookie(event, "__clerk_session_token");
    let token: string | null = null;

    if (sessionCookie) {
      token = sessionCookie;
      console.log("🍪 Found session cookie token");
    } else {
      // Check for Authorization header (from client-side API calls)
      const authHeader = getHeader(event, "authorization");
      if (authHeader && authHeader.startsWith("Bearer ")) {
        token = authHeader.substring(7);
        console.log("🔑 Found Authorization header token");
      }
    }

    if (!token) {
      console.log("❌ No authentication token found");
      throw createError({
        statusCode: 401,
        statusMessage: "Authentication required. Please sign in.",
      });
    }

    // Verify the token manually
    const clerkSecretKey = process.env.NUXT_CLERK_SECRET_KEY;
    if (!clerkSecretKey) {
      throw createError({
        statusCode: 500,
        statusMessage: "Server configuration error",
      });
    }

    const payload = await verifyToken(token, {
      secretKey: clerkSecretKey,
    });

    console.log("✅ Manual token verification successful:", {
      userId: payload.sub || payload.user_id,
      sessionId: payload.sid || payload.session_id,
    });

    // Get user details from Clerk API
    /** @type {import('@clerk/backend').ClerkClient} */
    const clerkClient = createClerkClient({
      secretKey: clerkSecretKey,
    });

    const userId = payload.sub || payload.user_id;
    let userDetails: any = null;

    try {
      console.log("🔄 Fetching user details from Clerk API...");
      userDetails = await clerkClient.users.getUser(userId! as string);
      console.log("✅ User details fetched:", {
        id: userDetails.id,
        email: userDetails.emailAddresses[0]?.emailAddress,
        firstName: userDetails.firstName,
        lastName: userDetails.lastName,
      });
    } catch (userError) {
      console.warn("⚠️ Failed to fetch user details:", userError.message);
    }

    return {
      success: true,
      message: "Server-side authentication successful",
      user: {
        userId: payload.sub || payload.user_id,
        sessionId: payload.sid || payload.session_id,
        email: payload.email,
        firstName: payload.given_name,
        lastName: payload.family_name,
        hasToken: true,
        tokenPreview: token ? `${token.substring(0, 20)}...` : null,
        // Additional user details from Clerk API
        clerkUser: userDetails
          ? {
              id: userDetails.id,
              email: userDetails.emailAddresses[0]?.emailAddress,
              firstName: userDetails.firstName,
              lastName: userDetails.lastName,
              createdAt: userDetails.createdAt,
              lastSignInAt: userDetails.lastSignInAt,
            }
          : null,
      },
      method: "verifyToken + Clerk API",
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error("❌ Server-side auth failed:", error);

    if (error.statusCode) {
      throw error;
    }

    throw createError({
      statusCode: 401,
      statusMessage: "Server-side authentication failed",
    });
  }
});
