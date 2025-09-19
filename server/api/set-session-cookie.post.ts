/**
 * Server endpoint to set session cookie for testing SSR authentication
 *
 * @description Simulates what should happen automatically with proper cookie handling.
 * This endpoint demonstrates that server-side cookie setting works, proving the issue
 * is with the headless variant not setting cookies automatically.
 *
 * @example
 * POST /api/set-session-cookie?token=<jwt_token>
 *
 * @param {string} token - JWT token from client
 * @returns {Object} Success response with user details
 * @returns {boolean} success - Whether cookie was set successfully
 * @returns {string} message - Success message
 * @returns {Object} user - User information
 * @returns {string} timestamp - Response timestamp
 *
 * @throws {400} When token is missing
 * @throws {500} When server configuration is invalid or token verification fails
 */
import { defineEventHandler, setCookie, getQuery } from "h3";
import { verifyToken } from "@clerk/backend";

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const token = query.token as string;

    if (!token) {
      throw createError({
        statusCode: 400,
        statusMessage: "Token is required",
      });
    }

    // Verify the token first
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

    // Set the session cookie (this is what should happen automatically)
    setCookie(event, "__clerk_session_token", token, {
      httpOnly: false, // Allow client-side access
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    console.log("🍪 Session cookie set by server:", {
      userId: payload.sub || payload.user_id,
      sessionId: payload.sid || payload.session_id,
    });

    return {
      success: true,
      message: "Session cookie set successfully",
      user: {
        userId: payload.sub || payload.user_id,
        sessionId: payload.sid || payload.session_id,
        email: payload.email,
        firstName: payload.given_name,
        lastName: payload.family_name,
      },
      timestamp: new Date().toISOString(),
    };
  } catch (error: any) {
    console.error("❌ Failed to set session cookie:", error);
    throw createError({
      statusCode: 500,
      statusMessage: error.message || "Failed to set session cookie",
    });
  }
});
