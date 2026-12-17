import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNetoffDraft, type NetoffAllocationItem } from "@/v2/core/netoff";
import { useV2DebouncedValue } from "@/v2/shared/hooks/useV2DebouncedValue";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import {
  invoiceNetoffApi as api,
  type InvoiceNetoffCommand,
} from "../api/invoiceNetoffApi";
import { invalidateInvoiceCash } from "../api/mutations/invalidateInvoiceCash";

const newKey = () =>
  globalThis.crypto?.randomUUID?.() ??
  `inv-netoff-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/**
 * Dữ liệu, phiếu nháp và thao tác cấn trừ của một hóa đơn. Giữ ở drawer để nút nằm ở footer
 * và phiếu nháp không mất khi đổi tab.
 */
export function useInvoiceNetoff(
  invoiceId: string,
  canUpdate: boolean,
  /** `active`: đang mở tab cấn trừ nên mới tải gợi ý. */
  active: boolean,
) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const qc = useQueryClient();
  const [search, setSearch] = React.useState("");
  const term = useV2DebouncedValue(search.trim(), 300);
  // Gửi lại đúng lệnh vừa lỗi thì giữ khóa cũ, để server không ghi hai lần.
  const attempt = React.useRef<{ body: string; key: string } | null>(null);

  const detail = useQuery({
    queryKey: ["invoices-finance", "netoff", invoiceId],
    queryFn: () => api.detail(invoiceId),
    retry: false,
  });
  const source = detail.data?.source;
  const open =
    canUpdate && !!source && !source.blockedReason && source.remaining > 0;
  const suggestions = useQuery({
    queryKey: ["invoices-finance", "netoff", invoiceId, "suggestions", term],
    queryFn: () => api.suggestions(invoiceId, term),
    enabled: active && open,
  });

  const onSettled = () => invalidateInvoiceCash(qc);
  const allocate = useMutation({
    mutationFn: (command: InvoiceNetoffCommand) => {
      const body = JSON.stringify(command);
      if (attempt.current?.body !== body) {
        attempt.current = { body, key: newKey() };
      }
      return api.allocate(command, attempt.current.key);
    },
    onSuccess: () => {
      attempt.current = null;
    },
    onSettled,
  });
  const reverse = useMutation({ mutationFn: api.reverse, onSettled });

  const run = async (
    action: () => Promise<unknown>,
    done: "allocated" | "reversed",
    failed: "allocateFailed" | "reverseFailed",
  ) => {
    try {
      await action();
      showToast({
        title: t(`v2.invoices.netoff.${done}`),
        variant: "success",
      });
      return true;
    } catch (error) {
      const title = t(`v2.invoices.netoff.${failed}`);
      showToast({
        title,
        description: extractV2ApiError(error, title),
        variant: "destructive",
      });
      return false;
    }
  };
  const send = (command: InvoiceNetoffCommand) =>
    run(() => allocate.mutateAsync(command), "allocated", "allocateFailed");

  const draft = useNetoffDraft({
    sourceRemaining: source?.remaining ?? 0,
    resetKey: invoiceId,
    onAllocate: (lines) => send({ invoiceId, lines }),
  });

  return {
    detail,
    draft,
    open,
    candidates: suggestions.data ?? [],
    loadingCandidates: suggestions.isFetching,
    search,
    setSearch,
    busy: allocate.isPending || reverse.isPending,
    changeAmount: (item: NetoffAllocationItem, amount: number) =>
      send({
        invoiceId,
        lines: [{ targetId: item.targetId, amount }],
        reversalIds: [item.id],
      }),
    reverse: (id: string) =>
      void run(() => reverse.mutateAsync(id), "reversed", "reverseFailed"),
  };
}

export type InvoiceNetoffState = ReturnType<typeof useInvoiceNetoff>;
