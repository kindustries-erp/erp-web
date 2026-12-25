import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  GarageCaseInvoiceLinesSection,
  GarageCaseInvoiceStockPickModal,
  createGarageInvoiceLineDraftFromStock,
  type GarageInvoiceStockPick,
} from "@/v2/core/cases-garage";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { listInvoiceStockPicks } from "../../api/caseInvoiceLinesApi";
import type {
  GarageCaseInvoiceLinesState,
  GarageInvoiceLinesConfirm,
} from "../../hooks/useGarageCaseInvoiceLines";

type Translate = (key: string, fallback: string) => string;

function confirmText(confirm: GarageInvoiceLinesConfirm, k: Translate) {
  if (confirm.kind === "disable")
    return {
      title: k("disableTitle", "Tắt xuất hóa đơn theo hạng mục riêng?"),
      message: k(
        "disableMessage",
        "Phiếu đang có {{count}} dòng dịch vụ xuất hóa đơn. Tắt chế độ thì các dòng này được giữ nguyên nhưng không dùng khi in, xuất và hoàn thành phiếu. Chỉ áp dụng khi bấm Lưu.",
      ).replace("{{count}}", String(confirm.count)),
      confirmLabel: k("disableConfirm", "Tắt chế độ"),
    };
  if (confirm.kind === "copy")
    return {
      title: k("copyTitle", "Ghi đè dịch vụ xuất hóa đơn?"),
      message: k(
        "copyMessage",
        "Bảng đang có dòng. Sao chép sẽ thay toàn bộ bằng dịch vụ thực làm; chỉ lưu khi bấm Lưu.",
      ),
      confirmLabel: k("copyConfirm", "Ghi đè"),
    };
  return {
    title: k("removeTitle", "Xóa dòng hóa đơn?"),
    message: k(
      "removeMessage",
      "Xóa dòng {{index}} khỏi bảng dịch vụ xuất hóa đơn? Thay đổi chỉ lưu khi bấm Lưu.",
    ).replace("{{index}}", String(confirm.index + 1)),
    confirmLabel: k("removeConfirm", "Xóa dòng"),
  };
}

/**
 * Khối "Dịch vụ xuất hóa đơn" của drawer phiếu, kèm hộp xác nhận. Trạng thái do drawer giữ
 * (`useGarageCaseInvoiceLines`) vì nút Lưu/Hủy nằm ở chân drawer.
 */
export function GarageCaseInvoiceLinesPanel({
  lines,
}: {
  lines: GarageCaseInvoiceLinesState;
}) {
  const { t } = useV2Translation();
  const k: Translate = (key, fallback) =>
    t(`v2.garageCaseInvoiceLines.${key}`, fallback);
  const { section, confirm, confirmAction, cancelConfirm } = lines;
  const text = confirm ? confirmText(confirm, k) : null;
  const [picking, setPicking] = React.useState(false);
  const stock = useQuery({
    queryKey: ["garage-case-invoice-stock-picks"],
    queryFn: listInvoiceStockPicks,
    enabled: picking,
    staleTime: 10_000,
  });
  // Dòng mới mang mã và tên món trên hóa đơn; số lượng và đơn giá bán do người dùng nhập cho khớp tổng phiếu
  const addPick = (item: GarageInvoiceStockPick) =>
    section.onChange([
      ...section.drafts,
      createGarageInvoiceLineDraftFromStock(Date.now(), item),
    ]);
  return (
    <>
      <GarageCaseInvoiceLinesSection
        {...section}
        onSave={undefined}
        onReset={undefined}
        onPickFromInvoiceStock={() => setPicking(true)}
      />
      <GarageCaseInvoiceStockPickModal
        open={picking}
        items={stock.data ?? []}
        loading={stock.isFetching}
        onPick={addPick}
        onCancel={() => setPicking(false)}
      />
      <V2ConfirmModal
        open={Boolean(confirm)}
        onOpenChange={(next) => !next && cancelConfirm()}
        title={text?.title}
        message={text?.message ?? ""}
        confirmLabel={text?.confirmLabel}
        cancelLabel={t("v2.common.cancel", "Hủy")}
        variant={confirm?.kind === "copy" ? "warning" : "danger"}
        // Phải nằm trên drawer.
        className="z-[700]"
        overlayClassName="z-[699]"
        onConfirm={confirmAction}
        onCancel={cancelConfirm}
      />
    </>
  );
}
