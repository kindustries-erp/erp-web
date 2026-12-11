import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { useV2GlobalDocumentDrawerStore } from "@/v2/shared/stores/useV2GlobalDocumentDrawerStore";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { V2ErpResource } from "@/v2/shared/types";
import { V2GlobalDocumentHost } from "./V2GlobalDocumentHost";

vi.mock("@/v2/modules/cases-garage", () => ({
  GarageCaseDrawerTab: {
    DETAIL: "detail",
    FINANCIALS: "financials",
  },
  GarageCaseDetailDrawer: ({
    caseId,
    openTab,
  }: {
    caseId: string;
    openTab: string;
  }) => (
    <div data-testid="global-garage-case-drawer">
      {caseId}:{openTab}
    </div>
  ),
}));

vi.mock("@/v2/modules/items-garage", () => ({
  GarageItemSearchField: () => null,
}));

vi.mock("@/v2/app/composition/GarageQuoteCompanyLetterhead", () => ({
  GarageQuoteCompanyLetterhead: () => null,
}));

vi.mock("@/v2/app/composition/GarageCaseInvoicePicker", () => ({
  GarageCaseInvoicePicker: () => null,
}));

vi.mock("@/v2/app/composition/GarageCaseSourceDocumentViewer", () => ({
  GarageCaseSourceDocumentViewer: () => null,
}));

describe("V2GlobalDocumentHost", () => {
  beforeEach(() => {
    useAuthStore.setState({ effectivePermissions: [] });
    useV2GlobalDocumentDrawerStore.getState().resetGlobalDocuments();
    useV2ToastStore.setState({ toasts: [] });
    window.history.replaceState(null, "", "/erp-invoices");
  });

  it("blocks opening global drawer when user lacks RBAC read permission", () => {
    const opened = useV2GlobalDocumentDrawerStore
      .getState()
      .openGlobalDocument({
        docType: "garage_case",
        recordId: "case-123",
        tabKey: "financials",
      });

    expect(opened).toBe(false);
    expect(useV2GlobalDocumentDrawerStore.getState().openDocuments).toEqual([]);
    expect(useV2ToastStore.getState().toasts.length).toBeGreaterThan(0);
  });

  it("opens global garage case drawer on current page without changing URL when permitted", async () => {
    useAuthStore.setState({
      effectivePermissions: [
        { collection: V2ErpResource.GARAGE, actions: ["read"] },
      ],
    });

    const opened = useV2GlobalDocumentDrawerStore
      .getState()
      .openGlobalDocument({
        docType: "garage_case",
        recordId: "case-123",
        tabKey: "financials",
      });

    expect(opened).toBe(true);
    render(<V2GlobalDocumentHost />);

    await waitFor(() => {
      expect(screen.getByTestId("global-garage-case-drawer")).toHaveTextContent(
        "case-123:financials",
      );
    });
    expect(window.location.pathname).toBe("/erp-invoices");
  });
});
