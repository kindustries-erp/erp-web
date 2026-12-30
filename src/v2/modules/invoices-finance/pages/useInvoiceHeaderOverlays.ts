import { useState } from "react";
import type { InvoiceDirection } from "@/v2/core/invoices";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";
import { invoiceTabDirection } from "../domain/invoiceView.rule";
import type { InvoiceHeaderOverlay } from "./InvoiceShapePage.actions.header";

/** Tab đang mở → chiều hóa đơn cho drawer (Tổng quan dùng IN) */
export function directionOfTab(tabKey: string): InvoiceDirection {
  return invoiceTabDirection(tabKey) ?? "IN";
}

/**
 * Drawer mở từ nút hành động của header. Chiều và từ khóa lấy theo tab đang xem
 * (`?tab=` và `<tab>.q` trên URL). Đăng nhập Cổng mở chồng lên drawer đồng bộ nên tách riêng.
 */
export function useInvoiceHeaderOverlays() {
  const params = useV2SearchParams();
  const [tabKey, setTabKey] = useState<string | null>(null);
  const [active, setActive] = useState<InvoiceHeaderOverlay | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);

  const activeTab = tabKey ?? params.get("tab") ?? "overview";
  // Từ khóa của bảng kê là mã hàng, diễn giải: không dùng để lọc danh sách hóa đơn
  const isList = activeTab === "in" || activeTab === "out";

  return {
    activeTab,
    active,
    open: (overlay: InvoiceHeaderOverlay) =>
      overlay === "portalLogin" ? setLoginOpen(true) : setActive(overlay),
    close: () => setActive(null),
    loginOpen,
    openLogin: () => setLoginOpen(true),
    closeLogin: () => setLoginOpen(false),
    onTabChange: setTabKey,
    direction: directionOfTab(activeTab),
    search: isList ? (params.get(`${activeTab}.q`) ?? "") : "",
  };
}

export type InvoiceHeaderOverlaysState = ReturnType<
  typeof useInvoiceHeaderOverlays
>;
