// proxy.ts
import NextAuth from "next-auth";
import { authConfig } from "@/@core/config/auth.config";

const { auth } = NextAuth(authConfig);

export const proxy = auth;
export default auth;

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|public|.*\\.png$|.*\\.jpg$|.*\\.jpeg$|.*\\.gif$|.*\\.svg$).*)",
  ],
};
