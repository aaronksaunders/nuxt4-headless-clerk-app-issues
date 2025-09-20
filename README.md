# Clerk + Nuxt 4 Headless Variant Issues

This project demonstrates two critical issues with `@clerk/nuxt` when using `clerkJSVariant: "headless"`.

## Issues

### 1. Control Components Don't Work
- `<SignedIn>` component doesn't render when user is authenticated
- `useAuth()` returns `userId: null` even when user is signed in
- `useUser()` works correctly but control components use `useAuth()` internally

### 2. SSR Authentication Fails
- SSR pages return 401 "No authentication token found"
- Session cookies are not automatically set with headless variant
- Manual token passing works but is that necessary? conldnt find example 

## Test the Issues

1. Sign in to the application
2. Observe that `<SignedIn>` component doesn't render (Issue 1)
3. Click "Test SSR Auth (Server Sets Cookie)" to set cookie
4. Click "SSR Dashboard" link - it now works with full user details (Issue 2)

## What This Demonstrates

### Server-Side Authentication Works
- JWT token verification using `verifyToken()`
- Full user details fetched from Clerk API using `createClerkClient()`
- Complete user information including email, name, creation date, last sign-in

### The Problem
- Headless variant doesn't automatically set session cookies
- SSR pages fail without manual cookie setting
- Control components don't recognize authenticated users

## Expected vs Actual

**Expected**: Control components and SSR should work automatically with headless variant
**Actual**: Control components fail, SSR requires manual cookie setting

This demonstrates that the headless variant breaks core functionality.

## Author

Created by Aaron K. Saunders

- 🎥 [YouTube Channel](https://www.youtube.com/channel/UCMCcqbJpyL3LAv3PJeYz2bg/)
- 🐦 [Twitter](https://x.com/aaronksaunders)
- 💼 [LinkedIn](https://www.linkedin.com/in/aaronksaunders/)
- 🌐 [GitHub](https://github.com/aaronksaunders)
