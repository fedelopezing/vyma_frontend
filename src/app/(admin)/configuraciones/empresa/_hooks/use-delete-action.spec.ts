import { describe, it, expect, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useDeleteAction } from "./use-delete-action";

describe("useDeleteAction hook", () => {
  it("initializes with dialog closed and targetId null", () => {
    const action = vi.fn().mockResolvedValue({ success: true });
    const { result } = renderHook(() => useDeleteAction({ action }));

    expect(result.current.targetId).toBeNull();
    expect(result.current.isDialogOpen).toBe(false);
    expect(result.current.isPending).toBe(false);
  });

  it("opens dialog on requestDelete and closes on cancelDelete", () => {
    const action = vi.fn().mockResolvedValue({ success: true });
    const { result } = renderHook(() => useDeleteAction({ action }));

    act(() => {
      result.current.requestDelete("123");
    });

    expect(result.current.targetId).toBe("123");
    expect(result.current.isDialogOpen).toBe(true);

    act(() => {
      result.current.cancelDelete();
    });

    expect(result.current.targetId).toBeNull();
    expect(result.current.isDialogOpen).toBe(false);
  });

  it("calls action and onDeleted on confirmDelete", async () => {
    const action = vi.fn().mockResolvedValue({ success: true, message: "Eliminado" });
    const onDeleted = vi.fn();
    const { result } = renderHook(() => useDeleteAction({ action, onDeleted }));

    act(() => {
      result.current.requestDelete("item-456");
    });

    await act(async () => {
      result.current.confirmDelete();
    });

    expect(action).toHaveBeenCalledWith("item-456");
    expect(onDeleted).toHaveBeenCalledWith("item-456");
    expect(result.current.targetId).toBeNull();
  });
});
