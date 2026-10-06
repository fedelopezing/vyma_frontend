import { NextResponse } from "next/server";
import { api } from "@/lib/axios";
import { auth } from "@/lib/auth";
import type { AuthSuccess } from "@/@core/types/auth.types";
import { isAxiosError } from "axios";

export async function POST(req: Request) {
  try {
    const session = await auth();

    const token = session?.accessToken || session?.selectionToken;

    if (!token) {
      return NextResponse.json(
        { message: "No autorizado. No se encontró token de sesión." },
        { status: 401 },
      );
    }

    const { companyUuid } = await req.json();

    if (!companyUuid) {
      return NextResponse.json({ message: "Compañía requerida" }, { status: 400 });
    }

    // Call backend to select company and get definitive tokens
    const { data } = await api.post<AuthSuccess>(
      "/auth/select-company",
      {
        companyUuid,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error in select-company API route:", error);
    const message = isAxiosError<{ message: string }>(error)
      ? (error.response?.data.message ?? "Error seleccionando la compañía")
      : "Error interno del servidor";
    return NextResponse.json({ message }, { status: 400 });
  }
}
