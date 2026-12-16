import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useV2DebouncedValue } from "@/v2/shared/hooks/useV2DebouncedValue";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { invoiceVoucherLinkApi as api } from "../api/invoiceVoucherLinkApi";
import { invalidateInvoiceCash } from "../api/mutations/invalidateInvoiceCash";

/** Liên kết tra cứu dòng tiền của một hóa đơn: không đổi công nợ. */
export function useInvoiceVoucherLinks(
  invoiceId: string,
  canLink: boolean,
  active: boolean,
) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const qc = useQueryClient();
  const [search, setSearch] = React.useState("");
  const term = useV2DebouncedValue(search.trim(), 300);

  const linked = useQuery({
    queryKey: ["invoices-finance", "voucher-links", invoiceId],
    queryFn: () => api.linked(invoiceId),
    enabled: active,
    retry: false,
  });
  const suggestions = useQuery({
    queryKey: ["invoices-finance", "voucher-suggestions", invoiceId, term],
    queryFn: () => api.suggestions(invoiceId, term),
    enabled: active && canLink,
  });

  const run = async (action: () => Promise<unknown>, done: string) => {
    try {
      await action();
      showToast({
        title: t(`v2.invoices.voucherLinks.${done}`),
        variant: "success",
      });
    } catch (error) {
      const title = t("v2.invoices.voucherLinks.failed");
      showToast({
        title,
        description: extractV2ApiError(error, title),
        variant: "destructive",
      });
    }
  };
  const onSettled = () => invalidateInvoiceCash(qc);
  const link = useMutation({
    mutationFn: (voucherId: string) => api.link(invoiceId, voucherId),
    onSettled,
  });
  const unlink = useMutation({
    mutationFn: (voucherId: string) => api.unlink(invoiceId, voucherId),
    onSettled,
  });

  return {
    linked: linked.data ?? [],
    error: linked.error,
    suggestions: suggestions.data ?? [],
    loading: linked.isLoading || suggestions.isFetching,
    search,
    setSearch,
    busy: link.isPending || unlink.isPending,
    link: (voucherId: string) =>
      void run(() => link.mutateAsync(voucherId), "linked"),
    unlink: (voucherId: string) =>
      void run(() => unlink.mutateAsync(voucherId), "unlinked"),
  };
}

export type InvoiceVoucherLinksState = ReturnType<
  typeof useInvoiceVoucherLinks
>;
