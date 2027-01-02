import { useQuery } from "@tanstack/react-query";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { InvoicePurpose } from "../domain/rules/invoicePurpose.rule";

export const invoicePurposesKey = ["v2-invoice-purposes"] as const;

export const fetchInvoicePurposes = async () =>
  (
    await v2HttpClient.get<{ data: InvoicePurpose[] }>(
      "/api/v2/invoices/purposes",
    )
  ).data.data;

/** Mục đích hóa đơn kèm tài khoản. Cần quyền xem hóa đơn. */
export const useInvoicePurposesQuery = () =>
  useQuery({
    queryKey: invoicePurposesKey,
    queryFn: fetchInvoicePurposes,
    staleTime: 60_000,
  });
