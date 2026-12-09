import { V2SectionStatus } from "@/v2/shared/components/molecules/v2-section-nav";
import { withoutBlankProcurementLines } from "../../../form/procurementLine.form";
import {
  neededDateIssue,
  type ProcurementRequestFormErrors,
  type ProcurementRequestFormValue,
} from "../../../form/procurementRequest.form";

/** Các nhóm của drawer đề nghị mua, theo thứ tự hiển thị (khớp `sectionKey` của `DrawerSection`). */
export enum ProcurementRequestSection {
  INFO = "info",
  ATTACHMENTS = "attachments",
  LINES = "lines",
}

/** Ô bắt buộc còn thiếu ở nhóm thông tin; dùng làm khóa dịch `v2.procurement.sectionNav.missing.*`. */
export type ProcurementRequestMissing =
  | "branch"
  | "title"
  | "requestDate"
  | "neededDate";

export interface ProcurementRequestSectionState {
  status?: V2SectionStatus;
  progress?: number;
  missing: ProcurementRequestMissing[];
}

export interface ProcurementRequestSectionInput {
  form: ProcurementRequestFormValue;
  errors: ProcurementRequestFormErrors;
  branchOptional: boolean;
  headerRequired?: boolean;
  /** Có nhóm đính kèm (module cấp API tệp). */
  withAttachments: boolean;
  attachmentCount: number;
  /** Đã bấm gửi duyệt mà chưa có tệp. */
  attachmentError?: boolean;
}

const done = (has: boolean) =>
  has ? V2SectionStatus.COMPLETE : V2SectionStatus.EMPTY;

function infoState({
  form,
  errors,
  branchOptional,
  headerRequired,
}: ProcurementRequestSectionInput): ProcurementRequestSectionState {
  const required: Array<[ProcurementRequestMissing, boolean]> = [
    ["requestDate", !!form.requestDate],
    ...(headerRequired
      ? ([
          ["title", !!form.title.trim()],
          ["neededDate", !neededDateIssue(form)],
        ] as Array<[ProcurementRequestMissing, boolean]>)
      : []),
    ...(branchOptional
      ? []
      : [["branch", !!form.branchId] as [ProcurementRequestMissing, boolean]]),
  ];
  const missing = required.filter(([, ok]) => !ok).map(([code]) => code);
  if (
    errors.requestDate ||
    errors.branchId ||
    errors.title ||
    errors.neededDate
  )
    return { status: V2SectionStatus.ERROR, missing };
  if (!missing.length) return { status: V2SectionStatus.COMPLETE, missing };
  const filled = required.length - missing.length;
  return filled
    ? {
        status: V2SectionStatus.PARTIAL,
        progress: filled / required.length,
        missing,
      }
    : { status: V2SectionStatus.EMPTY, missing };
}

/** Trạng thái từng nhóm để vẽ thanh mục lục tiến độ (dùng chung khi tạo, sửa và xem). */
export function procurementRequestSectionStates(
  input: ProcurementRequestSectionInput,
): Array<[ProcurementRequestSection, ProcurementRequestSectionState]> {
  const lines = withoutBlankProcurementLines(input.form.lines);
  const result: Array<
    [ProcurementRequestSection, ProcurementRequestSectionState]
  > = [[ProcurementRequestSection.INFO, infoState(input)]];
  if (input.withAttachments)
    result.push([
      ProcurementRequestSection.ATTACHMENTS,
      {
        status: input.attachmentError
          ? V2SectionStatus.ERROR
          : done(input.attachmentCount > 0),
        missing: [],
      },
    ]);
  result.push([
    ProcurementRequestSection.LINES,
    {
      status: input.errors.lines
        ? V2SectionStatus.ERROR
        : done(lines.length > 0),
      missing: [],
    },
  ]);
  return result;
}
