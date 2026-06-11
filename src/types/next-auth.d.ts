import type { DefaultSession } from "next-auth";
import type { User } from "@/@core";

// Augmentation de Session (usada en session callback y getServerSession)
declare module "next-auth" {
  interface Session {
    access_token: string;
    refresh_token: string;
    user: User & Omit<DefaultSession["user"], "emailVerified">;
  }
}

// Augmentation de JWT — debe apuntar a @auth/core/jwt donde vive la interfaz real
declare module "@auth/core/jwt" {
  interface JWT {
    access_token: string;
    refresh_token: string;
    user: User;
  }
}
