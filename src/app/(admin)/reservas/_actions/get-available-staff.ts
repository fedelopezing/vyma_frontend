"use server";

import axios from "axios";
import { redirect, unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";
import type { StaffMember, QueryAvailabilityDto } from "@/@core";

export async function getAvailableStaff(query: QueryAvailabilityDto): Promise<StaffMember[]> {
  try {
    const headers = await getAuthHeaders();
    const params = new URLSearchParams({
      serviceId: String(query.serviceId),
      startAt: query.startAt,
      endAt: query.endAt,
    });
    if (query.excludeReservationId) {
      params.set("excludeReservationId", query.excludeReservationId);
    }
    const { data } = await api.get<StaffMember[]>(
      `/reservations/availability?${params.toString()}`,
      { headers },
    );
    return data || [];
  } catch (error) {
    unstable_rethrow(error);
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      redirect("/login");
    }
    console.error("Error fetching available staff:", error);
    return [];
  }
}
