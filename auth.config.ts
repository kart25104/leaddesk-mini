import type { NextAuthConfig } from "next-auth";
import { NextResponse } from "next/server";

export const authConfig: NextAuthConfig = {
  pages: { signIn: "/admin/login" },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const isLoggedIn = !!auth?.user;
      const isLoginPage = request.nextUrl.pathname === "/admin/login";

      if (!isLoggedIn && !isLoginPage) {
        return NextResponse.redirect(new URL("/admin/login", request.nextUrl));
      }

      if (isLoggedIn && isLoginPage) {
        return NextResponse.redirect(new URL("/admin", request.nextUrl));
      }

      return true;
    },
  },
};