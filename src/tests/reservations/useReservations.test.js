import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useReservations } from "../../components/reservations/useReservations";
import { server } from "../mocks/server";
import { http, HttpResponse } from "msw";

beforeEach(() => localStorage.clear());

describe("useReservations — hook", () => {
  it("crée une réservation avec succès (201)", async () => {
    const { result } = renderHook(() => useReservations());
    const payload = {
      service_id: 1,
      booking_type: "daily",
      start_date: "2026-08-01",
      end_date: "2026-08-05",
      total_price: 480,
    };
    let res;
    await act(async () => {
      res = await result.current.createReservation(payload);
    });
    expect(res.error).toBeNull();
    expect(res.data.status).toBe(true);
    expect(result.current.loading.create).toBe(false);
  });

  it("propage les erreurs de validation 422 via errors", async () => {
    const { result } = renderHook(() => useReservations());
    let res;
    await act(async () => {
      res = await result.current.createReservation({ service_id: undefined, booking_type: "daily" });
    });
    expect(res.data).toBeNull();
    expect(res.error).toBeTruthy();
  });

  it("annule une réservation existante", async () => {
    const { result } = renderHook(() => useReservations());
    await act(async () => {
      await result.current.createReservation({
        service_id: 1,
        booking_type: "daily",
        start_date: "2026-08-01",
        end_date: "2026-08-05",
        total_price: 480,
      });
    });
    let res;
    await act(async () => {
      res = await result.current.cancelReservation(1);
    });
    expect(res.error).toBeNull();
    expect(res.data.status).toBe(true);
  });

  it("fetchReservations remplit la pagination (data.meta)", async () => {
    const { result } = renderHook(() => useReservations());
    await act(async () => {
      await result.current.fetchReservations();
    });
    await waitFor(() => {
      expect(result.current.pagination.total).toBeGreaterThanOrEqual(0);
    });
  });

  it("gère un tableau brut sans meta (dégradation gracieuse)", async () => {
    server.use(
      http.get("http://127.0.0.1:8000/api/reservations", () =>
        HttpResponse.json([{ id: 1, status: "pending" }, { id: 2, status: "confirmed" }])
      )
    );
    const { result } = renderHook(() => useReservations());
    await act(async () => {
      await result.current.fetchReservations();
    });
    await waitFor(() => {
      expect(result.current.reservations).toHaveLength(2);
      expect(result.current.reservations[0].status).toBe("pending");
      expect(result.current.pagination.current_page).toBe(1);
      expect(result.current.pagination.last_page).toBe(1);
      expect(result.current.pagination.total).toBe(0);
    });
  });
});