import {
  V2Badge,
  V2TableDateCell,
  V2TableText,
  V2Text,
  type V2Column,
} from "@/v2/shared/components";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import {
  isApprovalDocType,
  type ApprovalInboxRow,
} from "../../api/approvalsInbox.dto";

type Translate = (
  key: string,
  options?: string | Record<string, unknown>,
) => string;

const k = (key: string) => `v2.approvalsInbox.${key}`;

const text = (value: string | null) => <V2Text truncate>{value || "—"}</V2Text>;

/** Nhãn loại chứng từ; loại API mới thêm mà web chưa biết thì hiện "Chứng từ khác". */
export const approvalTypeLabel = (docType: string, t: Translate): string =>
  t(k(`types.${isApprovalDocType(docType) ? docType : "unknown"}`));

/**
 * Cột của hộp duyệt. Không khai báo `filter`: API chỉ lọc theo loại (tab) và luôn
 * sắp mới nhất trước. STT do bảng tự thêm.
 */
export const buildApprovalsInboxColumns = (
  t: Translate,
  openRow: (row: ApprovalInboxRow) => void,
): V2Column<ApprovalInboxRow>[] => [
  {
    key: "docType",
    label: t(k("columns.docType")),
    size: 170,
    mobileSlot: "badge",
    cell: (row) => (
      <V2Badge variant="secondary">{approvalTypeLabel(row.docType, t)}</V2Badge>
    ),
  },
  {
    key: "docNo",
    label: t(k("columns.docNo")),
    size: 170,
    mobileSlot: "title",
    cell: (row) => (
      <V2TableText
        text={row.docNo || t(k("noDocNo"))}
        onDetailClick={() => openRow(row)}
      />
    ),
  },
  {
    key: "summary",
    label: t(k("columns.summary")),
    size: 320,
    enableResizing: true,
    mobileSlot: "subtitle",
    cell: (row) => text(row.summary),
  },
  {
    key: "amount",
    label: t(k("columns.amount")),
    size: 140,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "meta",
    cell: (row) => text(row.amount === null ? null : formatAmount(row.amount)),
  },
  {
    key: "requesterName",
    label: t(k("columns.requesterName")),
    size: 180,
    cell: (row) => text(row.requesterName),
  },
  {
    key: "branchName",
    label: t(k("columns.branchName")),
    size: 150,
    mobileSlot: "hidden",
    cell: (row) => text(row.branchName),
  },
  {
    key: "submittedAt",
    label: t(k("columns.submittedAt")),
    size: 160,
    cell: (row) => <V2TableDateCell date={row.submittedAt} />,
  },
];
