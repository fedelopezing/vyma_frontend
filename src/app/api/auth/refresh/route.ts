import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { api } from "@/lib/axios";
import type { RefreshResponse } from "@/@core";

export async function POST() {
  const session = await auth();

  if (!session?.refresh_token) {
    return NextResponse.json({ error: "No refresh token" }, { status: 401 });
  }

  try {
    const { data } = await api.post<RefreshResponse>("/auth/refresh", {
      refresh_token: session.refresh_token,
    });
    // Retorna los nuevos tokens para que el interceptor los use
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Refresh failed" }, { status: 401 });
  }
}
