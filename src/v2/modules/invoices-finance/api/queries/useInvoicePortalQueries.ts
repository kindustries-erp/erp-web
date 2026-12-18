import { useQuery } from "@tanstack/react-query";
import { einvoiceSyncFinanceApi } from "../einvoiceSyncFinanceApi";

export const INVOICE_PORTAL_CONFIG_QUERY_KEY = ["invoice-portal", "config"];

/** Trạng thái token/tài khoản Cổng Thuế (không chứa giá trị token). */
export function useInvoicePortalConfigQuery(enabled = true) {
  return useQuery({
    queryKey: INVOICE_PORTAL_CONFIG_QUERY_KEY,
    queryFn: einvoiceSyncFinanceApi.getPortalConfig,
    enabled,
    staleTime: 30_000,
  });
}

/** Captcha đăng nhập Cổng; mỗi lần mở drawer hoặc bấm "Tải lại" lấy mã mới. */
export function useInvoicePortalCaptchaQuery(enabled: boolean) {
  return useQuery({
    queryKey: ["invoice-portal", "captcha"],
    queryFn: einvoiceSyncFinanceApi.getCaptcha,
    enabled,
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
}
