import {
  GarageCaseEinvoiceModal,
  GarageCaseEinvoicePickModal,
} from "@/v2/modules/cases-garage";
import {
  InvoiceShapePage,
  type GarageEinvoiceOverlayProps,
} from "@/v2/modules/invoices-finance";

/** Hộp hóa đơn nháp của phiếu garage: có phiếu thì mở thẳng, không thì cho chọn phiếu. */
function GarageEinvoice({ target, onClose }: GarageEinvoiceOverlayProps) {
  return target ? (
    <GarageCaseEinvoiceModal target={target} onClose={onClose} />
  ) : (
    <GarageCaseEinvoicePickModal onClose={onClose} />
  );
}

/** Trang hóa đơn kèm tạo hóa đơn nháp từ phiếu garage: hai module không import nhau nên ghép ở tầng app. */
export function InvoicesGaragePage() {
  return <InvoiceShapePage GarageEinvoice={GarageEinvoice} />;
}
