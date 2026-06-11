import "next-auth";

import type { JWT as CoreJWT } from "@auth/core/jwt";
import { Auth, User } from "@/@core";

declare module "next-auth" {
  interface JWT extends CoreJWT, Auth {}

  interface Session {
    access_token: string;
    user: User;
  }
}
