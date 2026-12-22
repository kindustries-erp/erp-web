import { useState } from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type {
  InvoiceSyncDirection,
  XmlImportResultDto,
} from "../../api/dtos/invoiceSync.dto";
import type {
  InvoiceSyncMutations,
  InvoiceSyncStream,
  InvoiceXmlStep,
} from "./invoiceSyncDrawerV2.type";

export const XML_IMPORT_ACCEPT = [".xml", ".zip", ".pdf"];

const fileKey = (file: File) => `${file.name}:${file.size}`;

/** Gộp tệp mới vào danh sách, bỏ tệp trùng tên và kích thước */
export function mergeImportFiles(current: File[], incoming: File[]): File[] {
  const seen = new Set(current.map(fileKey));
  const next = [...current];
  incoming.forEach((file) => {
    if (seen.has(fileKey(file))) return;
    seen.add(fileKey(file));
    next.push(file);
  });
  return next;
}

interface Input {
  stream: InvoiceSyncStream;
  mutations: InvoiceSyncMutations;
  direction: InvoiceSyncDirection;
}

/** Luồng nhập XML/ZIP/PDF: chọn tệp → nhập (terminal theo `runId`) → kết quả */
export function useInvoiceXmlImport({ stream, mutations, direction }: Input) {
  const { t } = useV2Translation();
  const { importXml } = mutations;
  const [files, setFiles] = useState<File[]>([]);
  const [result, setResult] = useState<XmlImportResultDto | null>(null);

  const addFiles = (accepted: File[]) =>
    setFiles((prev) => mergeImportFiles(prev, accepted));

  const removeFile = (index: number) =>
    setFiles((prev) => prev.filter((_, i) => i !== index));

  const reset = () => {
    setFiles([]);
    setResult(null);
  };

  const handleImport = () => {
    if (files.length === 0) return;
    const runId = stream.start("xml-import");
    importXml.mutate(
      { direction, files, runId },
      {
        onSuccess: (data) => {
          // Request trả về sau khi lượt đã xong: đóng terminal nếu lỡ sự kiện `done`.
          stream.complete(runId);
          setResult(data);
          setFiles([]);
        },
        onError: (error) =>
          stream.fail(
            extractV2ApiError(
              error,
              t("v2.invoicesSync.xml.failed", "Nhập XML thất bại"),
            ),
          ),
      },
    );
  };

  const step: InvoiceXmlStep = importXml.isPending
    ? "importing"
    : result
      ? "result"
      : "select";

  return {
    files,
    result,
    step,
    addFiles,
    removeFile,
    reset,
    handleImport,
  };
}
