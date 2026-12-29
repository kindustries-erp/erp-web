import { V2Text } from "@/v2/shared/components";
import {
  isCrossBranchTransfer,
  type StockTransferFormValue,
} from "../../../domain/stockTransfer";
import { StockVoucherStatus } from "../../../domain/stockVoucher";

const K = "v2.stockTransfers";

/** Câu nhắc phiếu chạy một bước hay hai bước, và ai làm bước kế tiếp */
export function StockTransferHint({
  form,
  status = StockVoucherStatus.DRAFT,
  t,
}: {
  form: StockTransferFormValue;
  status?: string;
  t: (key: string, fallback?: string) => string;
}) {
  const ready = Boolean(form.fromWarehouseId && form.toWarehouseId);
  let hint: string | null = null;
  if (status === StockVoucherStatus.SENT)
    hint = t(
      `${K}.hintSent`,
      "Hàng đang trên đường. Chi nhánh nhận kiểm đủ hàng rồi bấm Xác nhận đã nhận.",
    );
  else if (status === StockVoucherStatus.DRAFT && ready)
    hint = isCrossBranchTransfer(form)
      ? t(
          `${K}.hintCross`,
          "Hai chi nhánh khác nhau: bên gửi bấm Gửi hàng, bên nhận kiểm hàng rồi bấm Xác nhận đã nhận. Bút toán ghi vào ngày nhận.",
        )
      : t(
          `${K}.hintSame`,
          "Hai kho cùng chi nhánh: ghi sổ một lần, chỉ đổi chỗ để hàng, không có bút toán.",
        );
  if (!hint) return null;
  return (
    <V2Text variant="body-sm" className="text-muted-fg">
      {hint}
    </V2Text>
  );
}
