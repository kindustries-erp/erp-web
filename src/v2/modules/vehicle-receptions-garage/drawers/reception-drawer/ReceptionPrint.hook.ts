import * as React from "react";
import { useReactToPrint } from "react-to-print";
import type { ReceptionDetail } from "@/v2/core/vehicle-receptions";

/**
 * In phiếu bằng react-to-print; hộp thoại in của trình duyệt có "Lưu dưới dạng PDF".
 * Bản in chỉ render khi bấm In để không tải ảnh thừa.
 */
export function useReceptionPrint(
  detail: ReceptionDetail | undefined,
  /** Gọi khi hộp thoại in đóng (in xong, hủy hoặc lỗi) */
  onDone?: () => void,
) {
  const printRef = React.useRef<HTMLDivElement>(null);
  const [printing, setPrinting] = React.useState(false);
  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `PhieuTiepNhan_${detail?.receptionNo ?? ""}`,
    onAfterPrint: () => {
      setPrinting(false);
      onDone?.();
    },
    onPrintError: () => {
      setPrinting(false);
      onDone?.();
    },
  });

  React.useEffect(() => {
    if (!printing) return;
    // Chờ một nhịp cho ảnh object URL gắn vào DOM rồi mới mở hộp thoại in.
    const timer = window.setTimeout(() => handlePrint(), 400);
    return () => window.clearTimeout(timer);
  }, [printing, handlePrint]);

  return {
    printRef,
    printing,
    print: () => setPrinting(true),
  };
}
