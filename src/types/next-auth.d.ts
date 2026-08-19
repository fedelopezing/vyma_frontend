import type { DefaultSession } from "next-auth";
import type { User as CoreUser } from "@/@core";
import type { CompanyOption } from "@/@core/types/auth.types";

declare module "next-auth" {
  // Extend NextAuth User object that is returned by the provider
  interface User extends CoreUser {
    requiresCompanySelection?: boolean;
    selectionToken?: string;
    companyUuid?: string;
    companies?: CompanyOption[];
    accessToken?: string;
    refreshToken?: string;
    accessTokenExpires?: number;
  }

  interface Session {
    accessToken?: string;
    refreshToken?: string;
    accessTokenExpires?: number;
    error?: "RefreshAccessTokenError";
    requiresCompanySelection?: boolean;
    selectionToken?: string;
    companyUuid?: string;
    companies?: CompanyOption[];
    user: CoreUser & Omit<DefaultSession["user"], "emailVerified">;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    accessToken?: string;
    refreshToken?: string;
    accessTokenExpires?: number;
    error?: "RefreshAccessTokenError";
    requiresCompanySelection?: boolean;
    selectionToken?: string;
    companyUuid?: string;
    companies?: CompanyOption[];
    user: CoreUser;
  }
}
