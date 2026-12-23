import * as React from "react";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { GarageCaseListItem } from "@/v2/core/cases-garage";
import { GarageCaseEinvoiceModal } from "../components/garage-case-einvoice-panel";
import { useGarageCaseEinvoiceModal } from "./useGarageCaseEinvoiceModal";

const item = {
  id: "case-1",
  caseCode: "PDV-001",
  licensePlate: "51A-12345",
} as GarageCaseListItem;

describe("useGarageCaseEinvoiceModal", () => {
  it("chưa mở thì không có overlay", () => {
    const { result } = renderHook(() => useGarageCaseEinvoiceModal());
    expect(result.current.overlay).toBeNull();
  });

  it("mở theo phiếu rồi đóng lại", () => {
    const { result } = renderHook(() => useGarageCaseEinvoiceModal());
    act(() => result.current.onOpenEinvoice(item));

    const overlay = result.current.overlay as React.ReactElement<
      React.ComponentProps<typeof GarageCaseEinvoiceModal>
    >;
    expect(overlay.type).toBe(GarageCaseEinvoiceModal);
    expect(overlay.props.target).toEqual({
      caseId: "case-1",
      caseCode: "PDV-001",
      licensePlate: "51A-12345",
    });

    act(() => overlay.props.onClose());
    expect(result.current.overlay).toBeNull();
  });
});
