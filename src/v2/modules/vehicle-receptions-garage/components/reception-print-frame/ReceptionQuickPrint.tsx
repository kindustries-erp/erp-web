import * as React from "react";
import { useReceptionDetailQuery, useReceptionPhotoSrcs } from "../../api";
import { useReceptionPrint } from "../../drawers/reception-drawer/ReceptionPrint.hook";
import { useReceptionQuickPrintStore } from "../../hooks/useReceptionQuickPrintStore";
import { useReceptionToast } from "../../hooks/useReceptionToast";
import { ReceptionPrintFrame } from "./ReceptionPrintFrame";

/** Chờ ảnh tối đa chừng này rồi in luôn (ảnh lỗi thì bỏ qua, không treo). */
const PHOTO_WAIT_MS = 5000;

/**
 * In nhanh từ danh sách, không mở drawer: tải chi tiết phiếu và ảnh,
 * dựng bản in ẩn rồi mở hộp thoại in (có "Lưu dưới dạng PDF").
 */
export const ReceptionQuickPrint: React.FC = () => {
  const toast = useReceptionToast();
  const { id, clear } = useReceptionQuickPrintStore();
  const query = useReceptionDetailQuery(id);
  const detail = id ? query.data : undefined;
  const photos = React.useMemo(
    () =>
      detail ? [...detail.photos.RECEPTION, ...detail.photos.DELIVERY] : [],
    [detail],
  );
  const srcs = useReceptionPhotoSrcs(detail?.id ?? null, photos);
  const printer = useReceptionPrint(detail, clear);
  const [timedOut, setTimedOut] = React.useState(false);
  const loaded = photos.filter((p) => srcs[p.id]).length;
  const ready = !!detail && (loaded === photos.length || timedOut);

  React.useEffect(() => {
    setTimedOut(false);
    if (!detail) return;
    const timer = window.setTimeout(() => setTimedOut(true), PHOTO_WAIT_MS);
    return () => window.clearTimeout(timer);
  }, [detail]);

  React.useEffect(() => {
    if (ready && !printer.printing) printer.print();
    // Chỉ kích hoạt một lần khi đủ dữ liệu; `printer` đổi mỗi lần render.
  }, [ready]);

  React.useEffect(() => {
    if (id && query.isError) {
      toast.fail(query.error);
      clear();
    }
  }, [id, query.isError, query.error, toast, clear]);

  if (!detail) return null;
  return (
    <ReceptionPrintFrame
      detail={detail}
      photoSrcs={srcs}
      printRef={printer.printRef}
    />
  );
};
ReceptionQuickPrint.displayName = "ReceptionQuickPrint";
