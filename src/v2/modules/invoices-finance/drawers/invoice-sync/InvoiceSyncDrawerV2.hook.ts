import "../../locales/invoicesSync.locale";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useInvoiceSyncPeriod,
  type InvoiceSyncMethod,
} from "@/v2/core/invoices";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  InvoiceSyncDirection,
  InvoiceSyncStage,
} from "../../api/dtos/invoiceSync.dto";
import { invalidateInvoiceLists } from "../../api/mutations/invalidateInvoiceLists";
import { useInvoiceSyncMutations } from "../../api/mutations/useInvoiceSyncMutations";
import { useInvoicePortalConfigQuery } from "../../api/queries/useInvoicePortalQueries";
import { useInvoiceSyncStream } from "../../hooks/useInvoiceSyncStream";
import { buildInvoiceSyncV2Actions } from "./invoiceSyncDrawerV2.actions";
import { toSyncProgressModel } from "./invoiceSyncTerminal.helper";
import { useInvoiceGdtSync } from "./useInvoiceGdtSync";
import { useInvoiceXmlImport } from "./useInvoiceXmlImport";

export interface UseInvoiceSyncDrawerV2Input {
  open: boolean;
  onClose: () => void;
  initialDirection: InvoiceSyncDirection;
}

/**
 * Ghép state drawer đồng bộ V2: chiều, nguồn, kỳ, trạng thái Cổng, SSE terminal,
 * luồng Cổng Thuế và luồng nhập file. Lượt kết thúc (SSE) thì làm mới bảng lần nữa,
 * vì chi tiết/XML còn chạy nền sau khi request trả về.
 */
export function useInvoiceSyncDrawerV2({
  open,
  onClose,
  initialDirection,
}: UseInvoiceSyncDrawerV2Input) {
  const { t } = useV2Translation();
  const queryClient = useQueryClient();
  const [direction, setDirection] = useState(initialDirection);
  const [method, setMethod] = useState<InvoiceSyncMethod>("GDT");
  const period = useInvoiceSyncPeriod();
  const portal = useInvoicePortalConfigQuery(open);
  const stream = useInvoiceSyncStream(open);
  const mutations = useInvoiceSyncMutations();
  const gdt = useInvoiceGdtSync({
    stream,
    mutations,
    direction,
    dateFrom: period.dateFrom,
    dateTo: period.dateTo,
  });
  const xml = useInvoiceXmlImport({ stream, mutations, direction });

  // Mở lại drawer: về chiều của tab đang xem, tháng hiện tại, terminal trống
  const { reset: resetPeriod } = period;
  const { reset: resetStream } = stream;
  const { reset: resetXml } = xml;
  const { clearResult } = gdt;
  useEffect(() => {
    if (!open) return;
    setDirection(initialDirection);
    setMethod("GDT");
    resetPeriod();
    resetStream();
    resetXml();
    clearResult();
  }, [open]);

  const status = stream.run.status;
  const prevStatus = useRef(status);
  useEffect(() => {
    const finished = status === "done" || status === "error";
    if (finished && prevStatus.current === "running") {
      invalidateInvoiceLists(queryClient);
    }
    prevStatus.current = status;
  }, [status, queryClient]);

  const stageLabel = useCallback(
    (stage: InvoiceSyncStage) => t(`v2.invoicesSync.stage.${stage}`, stage),
    [t],
  );
  const progress = useMemo(
    () => toSyncProgressModel(stream.run, stageLabel),
    [stream.run, stageLabel],
  );

  const config = portal.data;
  const noCredential = !config?.hasToken && !config?.hasPassword;
  const busy =
    status === "running" ||
    gdt.syncing ||
    gdt.bulkXmlLoading ||
    xml.step === "importing";

  const actions = buildInvoiceSyncV2Actions({
    method,
    xmlStep: xml.step,
    fileCount: xml.files.length,
    busy,
    bulkXml: { loading: gdt.bulkXmlLoading, disabled: noCredential },
    labels: {
      close: t("v2.invoicesSync.gdt.close", "Đóng"),
      bulkXml: t("v2.invoicesSync.gdt.bulkXml", "Tải lại XML"),
      bulkXmlLoading: t(
        "v2.invoicesSync.gdt.bulkXmlLoading",
        "Đang tải XML...",
      ),
      clear: t("v2.invoicesSync.xml.clear", "Bỏ hết"),
      import: t("v2.invoicesSync.xml.import", {
        defaultValue: "Nhập {{count}} tệp",
        count: xml.files.length,
      }),
      importing: t("v2.invoicesSync.xml.importing", "Đang nhập..."),
      importMore: t("v2.invoicesSync.xml.importMore", "Nhập thêm"),
    },
    handlers: {
      onClose,
      onBulkXml: gdt.handleBulkXml,
      onClear: xml.reset,
      onImport: xml.handleImport,
      onImportMore: () => {
        xml.reset();
        stream.reset();
      },
    },
  });

  return {
    direction,
    setDirection,
    method,
    setMethod,
    period,
    noCredential,
    busy,
    progress,
    gdt,
    xml,
    actions,
    confirmOnClose: xml.files.length > 0 || busy,
  };
}
