"use server";

import axios from "axios";
import { redirect, unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";
import type { PaginatedReservations, ReservationQueryParams } from "@/@core";

export async function getReservations(
  params?: ReservationQueryParams,
): Promise<PaginatedReservations> {
  try {
    const headers = await getAuthHeaders();
    const query = new URLSearchParams();

    if (params?.page) query.set("page", String(params.page));
    if (params?.limit) query.set("limit", String(params.limit));
    if (params?.status) query.set("status", params.status);
    if (params?.clientId) query.set("clientId", params.clientId);
    if (params?.serviceId) query.set("serviceId", String(params.serviceId));
    if (params?.staffMemberId) query.set("staffMemberId", String(params.staffMemberId));
    if (params?.scheduledAtFrom) query.set("scheduledAtFrom", params.scheduledAtFrom);
    if (params?.scheduledAtTo) query.set("scheduledAtTo", params.scheduledAtTo);

    const queryString = query.toString() ? `?${query.toString()}` : "";
    const { data } = await api.get<PaginatedReservations>(`/reservations${queryString}`, {
      headers,
    });

    return (
      data || {
        data: [],
        total: 0,
        page: 1,
        limit: 20,
      }
    );
  } catch (error) {
    unstable_rethrow(error);
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      redirect("/login");
    }
    console.error("Error fetching reservations:", error);
    return {
      data: [],
      total: 0,
      page: 1,
      limit: 20,
    };
  }
}
