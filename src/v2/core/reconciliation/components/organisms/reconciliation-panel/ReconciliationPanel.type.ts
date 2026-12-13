import type { ReconciliationPort } from "../../../domain/types/reconciliation.types";
import type { ReconciliationFileStepProps } from "../../molecules/reconciliation-file-step";

export interface ReconciliationPanelProps extends Pick<
  ReconciliationFileStepProps,
  "accounts" | "defaultAccountId" | "defaultFrom" | "defaultTo"
> {
  port: ReconciliationPort;
  /** Quyền sửa nguồn: upload, áp dụng, hoàn tác. */
  canUpdate: boolean;
}
