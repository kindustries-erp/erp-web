import type { DrawerAction } from "@/v2/shared/components";
import type { InvoiceXmlStep } from "./invoiceSyncDrawerV2.type";

export interface InvoiceSyncV2ActionInput {
  method: "GDT" | "XML";
  xmlStep: InvoiceXmlStep;
  fileCount: number;
  /** Đang có lượt chạy (đồng bộ, tải XML, nhập): khóa các nút khởi chạy khác */
  busy: boolean;
  bulkXml: { loading: boolean; disabled: boolean };
  labels: {
    close: string;
    bulkXml: string;
    bulkXmlLoading: string;
    clear: string;
    import: string;
    importing: string;
    importMore: string;
  };
  handlers: {
    onClose: () => void;
    onBulkXml: () => void;
    onClear: () => void;
    onImport: () => void;
    onImportMore: () => void;
  };
}

/** Nút chân drawer đồng bộ V2 theo nguồn (Cổng Thuế / file) và bước nhập file */
export function buildInvoiceSyncV2Actions({
  method,
  xmlStep,
  fileCount,
  busy,
  bulkXml,
  labels,
  handlers,
}: InvoiceSyncV2ActionInput): DrawerAction[] {
  const close: DrawerAction = {
    label: labels.close,
    variant: "outline",
    onClick: handlers.onClose,
  };

  if (method === "GDT") {
    return [
      {
        label: bulkXml.loading ? labels.bulkXmlLoading : labels.bulkXml,
        variant: "outline",
        align: "left",
        loading: bulkXml.loading,
        disabled: bulkXml.disabled || busy,
        onClick: handlers.onBulkXml,
      },
      close,
    ];
  }

  if (xmlStep === "result") {
    return [
      {
        label: labels.importMore,
        variant: "outline",
        align: "left",
        onClick: handlers.onImportMore,
      },
      close,
    ];
  }

  const importing = xmlStep === "importing";
  return [
    {
      label: labels.clear,
      variant: "outline",
      align: "left",
      disabled: fileCount === 0 || importing,
      onClick: handlers.onClear,
    },
    {
      label: importing ? labels.importing : labels.import,
      variant: "primary",
      loading: importing,
      disabled: fileCount === 0 || busy,
      onClick: handlers.onImport,
    },
  ];
}
