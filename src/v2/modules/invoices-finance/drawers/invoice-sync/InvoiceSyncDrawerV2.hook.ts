import "../../locales/invoicesSync.locale";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  useInvoiceSyncPeriod,
  type InvoiceSyncMethod,
} from "@/v2/core/invoices";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  InvoiceSyncDirection,
  InvoiceSyncStage,
} from "../../api/dtos/invoiceSync.dto";
import { useInvoiceSyncMutations } from "../../api/mutations/useInvoiceSyncMutations";
import { useInvoicePortalConfigQuery } from "../../api/queries/useInvoicePortalQueries";
import { useAttachRunningSync } from "../../hooks/useAttachRunningSync";
import { useInvoiceSyncRun } from "../../hooks/useInvoiceSyncRun";
import { buildInvoiceSyncV2Actions } from "./invoiceSyncDrawerV2.actions";
import { toSyncProgressModel } from "./invoiceSyncTerminal.helper";
import { useInvoiceGdtSync } from "./useInvoiceGdtSync";
import { useInvoiceXmlImport } from "./useInvoiceXmlImport";

/** Lượt drawer đồng bộ theo dõi: Cổng Thuế, tải lại XML, nhập file. */
const SYNC_DRAWER_KINDS = ["gdt-range", "xml-refetch", "xml-import"] as const;

export interface UseInvoiceSyncDrawerV2Input {
  open: boolean;
  onClose: () => void;
  initialDirection: InvoiceSyncDirection;
}

/**
 * Ghép state drawer đồng bộ V2: chiều, nguồn, kỳ, trạng thái Cổng, terminal của lượt,
 * luồng Cổng Thuế và luồng nhập file. Lượt sống ở store của trang: đóng drawer lượt vẫn
 * chạy và vẫn được theo dõi, mở lại thấy đủ log; trang tự làm mới bảng khi lượt xong.
 */
export function useInvoiceSyncDrawerV2({
  open,
  onClose,
  initialDirection,
}: UseInvoiceSyncDrawerV2Input) {
  const { t } = useV2Translation();
  const [direction, setDirection] = useState(initialDirection);
  const [method, setMethod] = useState<InvoiceSyncMethod>("GDT");
  const period = useInvoiceSyncPeriod();
  const portal = useInvoicePortalConfigQuery(open);
  const stream = useInvoiceSyncRun({
    kinds: SYNC_DRAWER_KINDS,
    direction,
    open,
  });
  const attachSync = useAttachRunningSync(stream);
  const mutations = useInvoiceSyncMutations();
  const gdt = useInvoiceGdtSync({
    stream,
    mutations,
    direction,
    dateFrom: period.dateFrom,
    dateTo: period.dateTo,
    onStartError: attachSync.handleStartError,
  });
  const xml = useInvoiceXmlImport({ stream, mutations, direction });

  // Mở lại drawer: về chiều của tab đang xem, tháng hiện tại; terminal giữ lượt đang theo dõi
  const { reset: resetPeriod } = period;
  const { reset: resetXml } = xml;
  const { clearResult } = gdt;
  useEffect(() => {
    if (!open) return;
    setDirection(initialDirection);
    setMethod("GDT");
    resetPeriod();
    resetXml();
    clearResult();
  }, [open]);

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
    stream.running ||
    gdt.syncing ||
    gdt.bulkXmlLoading ||
    xml.step === "importing";

  /** Đóng khi lượt còn chạy: không hỏi, chỉ báo lượt chạy nền. */
  const handleClose = () => attachSync.closeInBackground(onClose);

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
      onClose: handleClose,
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
    runNotice: attachSync.notice,
    handleClose,
    confirmOnClose: xml.files.length > 0 && !busy,
  };
}
