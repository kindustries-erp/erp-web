import {
  formatIsoDateForDisplay,
  V2DrawerInfoGrid,
  type DrawerRowConfig,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { ProcurementRequestFormValue } from "../../../../form/procurementRequest.form";
import { placeBranchAfter } from "../../../../procurement.branch";

/** Chế độ xem đầu đề đề nghị: lưới bốn ô, theo đúng thứ tự nhập (Garage: chi nhánh sau ngày cần hàng). */
export function ProcurementRequestHeaderView({
  form,
  branchOptional = false,
  hideBranch = false,
}: {
  form: ProcurementRequestFormValue;
  branchOptional?: boolean;
  hideBranch?: boolean;
}) {
  const { t } = useV2Translation();
  const rows: DrawerRowConfig[] = placeBranchAfter(
    [
      {
        key: "branch",
        label: t("v2.procurement.fields.branch", "Chi nhánh"),
        value: form.branchName || "—",
      },
      {
        key: "requestDate",
        label: t("v2.procurement.fields.requestDate", "Ngày đề nghị"),
        value: formatIsoDateForDisplay(form.requestDate) || "—",
      },
      {
        key: "neededDate",
        label: t("v2.procurement.fields.neededDate", "Ngày cần hàng"),
        value: formatIsoDateForDisplay(form.neededDate) || "—",
      },
      {
        key: "title",
        label: t("v2.procurement.fields.title", "Nội dung"),
        value: form.title || "—",
        className: "col-span-2",
      },
      {
        key: "remarks",
        label: t("v2.procurement.fields.remarks", "Ghi chú"),
        value: form.remarks || "—",
        className: "col-span-2",
      },
    ],
    ["branch"],
    "neededDate",
    branchOptional,
  );
  return (
    <V2DrawerInfoGrid
      rows={rows.filter((row) => !(hideBranch && row.key === "branch"))}
    />
  );
}
