import { useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  InvoiceSyncDirection,
  OriginalPdfSyncRequest,
  PortalLoginRequest,
  PortalSyncRequest,
} from "../dtos/invoiceSync.dto";
import { einvoiceSyncFinanceApi } from "../einvoiceSyncFinanceApi";
import { INVOICE_PORTAL_CONFIG_QUERY_KEY } from "../queries/useInvoicePortalQueries";
import { invalidateInvoiceLists } from "./invalidateInvoiceLists";

interface ImportXmlVars {
  direction: InvoiceSyncDirection;
  files: File[];
  runId: string;
}

/**
 * Mutations của nhóm thao tác Cổng Thuế / nhập XML. Lượt đồng bộ chạy nền tiếp sau khi
 * request trả về, nên drawer gọi `invalidateInvoiceLists` lần nữa khi SSE báo xong.
 */
export function useInvoiceSyncMutations() {
  const queryClient = useQueryClient();
  const refreshLists = () => invalidateInvoiceLists(queryClient);
  const refreshPortal = () =>
    void queryClient.invalidateQueries({
      queryKey: INVOICE_PORTAL_CONFIG_QUERY_KEY,
    });

  const syncPortal = useMutation({
    mutationFn: (vars: PortalSyncRequest) =>
      einvoiceSyncFinanceApi.syncPortal(vars),
    onSuccess: refreshLists,
  });

  const bulkDownloadXml = useMutation({
    mutationFn: ({
      direction,
      runId,
    }: {
      direction: InvoiceSyncDirection;
      runId: string;
    }) => einvoiceSyncFinanceApi.bulkDownloadXml(direction, runId),
    onSuccess: refreshLists,
  });

  const importXml = useMutation({
    mutationFn: ({ direction, files, runId }: ImportXmlVars) =>
      einvoiceSyncFinanceApi.importXml(direction, files, runId),
    onSuccess: refreshLists,
  });

  const login = useMutation({
    mutationFn: (body: PortalLoginRequest) =>
      einvoiceSyncFinanceApi.login(body),
    onSuccess: refreshPortal,
  });

  const startOriginalPdfSync = useMutation({
    mutationFn: (body: OriginalPdfSyncRequest) =>
      einvoiceSyncFinanceApi.startOriginalPdfSync(body),
  });

  return {
    syncPortal,
    bulkDownloadXml,
    importXml,
    login,
    startOriginalPdfSync,
  };
}
