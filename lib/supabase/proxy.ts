import {
  buildMustChangePasswordRedirectUrl,
  isProfilePath,
  isProtectedAppPath,
} from "@/lib/auth/must-change-password";
import { fetchProfileAccessFlags } from "@/lib/auth/profile-access-flags";
import { ROUTES } from "@/lib/routes";
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { hasEnvVars } from "../utils";

const PUBLIC_PATHS = new Set([
  "/",
  "/login",
  "/registro",
  "/auth/login",
  "/auth/sign-up",
  "/auth/confirm",
  "/auth/forgot-password",
  "/auth/update-password",
  "/auth/error",
  "/auth/sign-up-success",
]);

const AUTH_ENTRY_PATHS = new Set([
  "/login",
  "/registro",
  "/auth/login",
  "/auth/sign-up",
]);

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.has(pathname) || pathname.startsWith("/docs");
}

function isAuthEntryPath(pathname: string): boolean {
  return AUTH_ENTRY_PATHS.has(pathname);
}

function attachPathnameHeader(
  response: NextResponse,
  pathname: string,
): NextResponse {
  response.headers.set("x-pathname", pathname);
  return response;
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  // If the env vars are not set, skip proxy check. You can remove this
  // once you setup the project.
  if (!hasEnvVars) {
    return supabaseResponse;
  }

  const pathname = request.nextUrl.pathname;

  // With Fluid compute, don't put this client in a global environment
  // variable. Always create a new one on each request.
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Do not run code between createServerClient and
  // supabase.auth.getClaims(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  // IMPORTANT: If you remove getClaims() and you use server-side rendering
  // with the Supabase client, your users may be randomly logged out.
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;
  const userId = typeof user?.sub === "string" ? user.sub : null;

  if (userId && isAuthEntryPath(pathname)) {
    const flags = await fetchProfileAccessFlags(supabase, userId);
    const url = request.nextUrl.clone();
    if (flags?.must_change_password) {
      url.pathname = ROUTES.PROFILE;
      url.search = `?reason=must_change_password`;
    } else {
      url.pathname = ROUTES.DASHBOARD;
    }
    return NextResponse.redirect(url);
  }

  if (!user) {
    if (isProtectedAppPath(pathname)) {
      const url = request.nextUrl.clone();
      url.pathname = ROUTES.LOGIN;
      return NextResponse.redirect(url);
    }

    if (!isPublicPath(pathname)) {
      const url = request.nextUrl.clone();
      url.pathname = ROUTES.LOGIN;
      return NextResponse.redirect(url);
    }
  }

  if (userId && isProtectedAppPath(pathname) && !isProfilePath(pathname)) {
    const flags = await fetchProfileAccessFlags(supabase, userId);
    if (flags?.must_change_password) {
      const url = request.nextUrl.clone();
      url.pathname = ROUTES.PROFILE;
      url.search = `?reason=must_change_password`;
      return NextResponse.redirect(url);
    }
  }

  // IMPORTANT: You *must* return the supabaseResponse object as it is.
  // If you're creating a new response object with NextResponse.next() make sure to:
  // 1. Pass the request in it, like so:
  //    const myNewResponse = NextResponse.next({ request })
  // 2. Copy over the cookies, like so:
  //    myNewResponse.cookies.setAll(supabaseResponse.cookies.getAll())
  // 3. Change the myNewResponse object to fit your needs, but avoid changing
  //    the cookies!
  // 4. Finally:
  //    return myNewResponse
  // If this is not done, you may be causing the browser and server to go out
  // of sync and terminate the user's session prematurely!

  return attachPathnameHeader(supabaseResponse, pathname);
}
