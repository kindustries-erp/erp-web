import {
  GarageCaseEntryLines,
  activeGarageCaseLines,
  type GarageCaseDetail,
} from "@/v2/core/cases-garage";
import { DrawerSection, V2Stack } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseInvoiceLinesState } from "../../hooks/useGarageCaseInvoiceLines";
import { GarageCaseInvoiceLinesPanel } from "./GarageCaseInvoiceLinesPanel";

/**
 * Tab "Xuất hóa đơn" của drawer phiếu: bảng dịch vụ thực làm chỉ xem (để đối chiếu), dưới là khối
 * dịch vụ xuất hóa đơn. Sửa dịch vụ thực làm vẫn ở tab Chi tiết; lưu dịch vụ xuất hóa đơn bằng nút ở chân drawer.
 */
export function GarageCaseInvoiceLinesTab({
  record,
  lines,
}: {
  record: GarageCaseDetail;
  lines: GarageCaseInvoiceLinesState;
}) {
  const { t } = useV2Translation();
  const title = t("v2.garageCaseInvoiceLines.actualTitle", "Dịch vụ thực làm");
  return (
    <V2Stack gap="md" data-testid="garage-case-invoice-lines-tab">
      <DrawerSection
        collapsible
        sectionKey="invoice-actual-lines"
        title={title}
        count={activeGarageCaseLines(record.services).length}
      >
        <GarageCaseEntryLines
          title={title}
          testId="garage-case-invoice-actual-lines"
          lines={record.services}
          showTax
        />
      </DrawerSection>
      <GarageCaseInvoiceLinesPanel lines={lines} />
    </V2Stack>
  );
}
