import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  NO_APPROVAL_GATE,
  requiresApproverPick,
} from "../../../approval/approval.gate";
import { useApproversQuery } from "../../../hooks/useApproversQuery";
import type { ProcurementDrawerProps } from "../../../procurement.drawer.type";
import { showProcurementWarning } from "../../../procurement.toast";
import type { ProcurementRequestSaveVars } from "./ProcurementRequestDrawer.save.hook";

export interface UseProcurementRequestSubmitInput {
  props: ProcurementDrawerProps;
  /** true khi form hợp lệ; đồng thời bật hiển thị lỗi */
  validate: () => boolean;
  demandFiles: () => void;
  noFiles: boolean;
  requestReveal: () => void;
  save: (vars: ProcurementRequestSaveVars | undefined) => void;
}

/**
 * Lưu nháp và gửi duyệt từ drawer: kiểm trường bắt buộc (gửi duyệt kiểm thêm tệp đính kèm),
 * khóa duyệt bật thì chọn người duyệt trước khi gọi.
 */
export function useProcurementRequestSubmit(
  input: UseProcurementRequestSubmitInput,
) {
  const { t } = useV2Translation();
  const [approverOpen, setApproverOpen] = React.useState(false);
  const { props } = input;
  const approvers = useApproversQuery(props.approvalConfigPath, approverOpen);

  const check = (forSubmit: boolean): boolean => {
    const valid = input.validate();
    if (forSubmit) input.demandFiles();
    const missingFiles =
      forSubmit && Boolean(props.attachmentsRequired) && input.noFiles;
    if (valid && !missingFiles) return true;
    input.requestReveal();
    showProcurementWarning(
      t("v2.procurement.drawer.missingInfo", "Thiếu thông tin"),
      valid
        ? t(
            "v2.procurement.attachments.required",
            "Đính kèm ít nhất 1 tệp trước khi gửi duyệt",
          )
        : t(
            "v2.procurement.drawer.fillRequired",
            "Vui lòng điền các trường bắt buộc",
          ),
    );
    return false;
  };

  return {
    submit: () => {
      if (check(false)) input.save(undefined);
    },
    submitRequest: () => {
      if (!check(true)) return;
      const gate = props.approval ?? NO_APPROVAL_GATE;
      if (requiresApproverPick(gate, "submit")) setApproverOpen(true);
      else input.save({ submit: true });
    },
    confirmApprover: (approverId: string) => {
      setApproverOpen(false);
      input.save({ submit: true, approverId });
    },
    approverOpen,
    closeApprover: () => setApproverOpen(false),
    approvers: approvers.data ?? [],
    approversLoading: approvers.isFetching,
  };
}
