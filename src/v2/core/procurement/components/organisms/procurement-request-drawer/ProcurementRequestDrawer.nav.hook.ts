import * as React from "react";
import { FileText, ListChecks, Paperclip, type LucideIcon } from "lucide-react";
import {
  revealV2Section,
  V2SectionStatus,
  type V2SectionNavItem,
} from "@/v2/shared/components/molecules/v2-section-nav";
import { createV2OwnerFilesApi, useV2OwnerFilesQuery } from "@/v2/shared/files";
import type { ProcurementDrawerAttachments } from "../../../procurement.drawer.type";
import {
  procurementRequestSectionStates,
  ProcurementRequestSection as S,
  type ProcurementRequestSectionInput,
} from "./procurementRequestSections";

type Translate = (key: string, fallback?: string) => string;

const ICONS: Record<S, LucideIcon> = {
  [S.INFO]: FileText,
  [S.ATTACHMENTS]: Paperclip,
  [S.LINES]: ListChecks,
};

const LABEL_FALLBACK: Record<S, string> = {
  [S.INFO]: "Thông tin đề nghị",
  [S.LINES]: "Dòng hàng",
  [S.ATTACHMENTS]: "Tệp đính kèm",
};

/** Số tệp: tệp chờ khi tạo, hoặc danh sách đã lưu (dùng chung cache với panel đính kèm). */
function useAttachmentCount(
  attachments: ProcurementDrawerAttachments | undefined,
  documentId: string | null,
  pendingCount: number,
): { count: number; loading: boolean } {
  const api = React.useMemo(
    () =>
      attachments
        ? attachments.api(documentId ?? "_")
        : createV2OwnerFilesApi("/_no-attachments"),
    [attachments, documentId],
  );
  // Không có đính kèm hoặc đang tạo mới thì không gọi API.
  const files = useV2OwnerFilesQuery(api, !!attachments && !!documentId);
  return {
    count: documentId ? (files.data?.items.length ?? 0) : pendingCount,
    loading: !!documentId && files.isLoading,
  };
}

export interface ProcurementRequestSectionNavInput extends Omit<
  ProcurementRequestSectionInput,
  "attachmentCount" | "withAttachments" | "attachmentError"
> {
  /** Đã bấm gửi duyệt ở họ bắt buộc tệp: thiếu tệp thì nhóm đính kèm báo lỗi. */
  filesDemanded?: boolean;
  attachments?: ProcurementDrawerAttachments;
  documentId: string | null;
  pendingCount: number;
}

/**
 * Thanh mục lục tiến độ của drawer đề nghị mua: mỗi nhóm có trạng thái (chưa có, chưa đủ, đã có, lỗi);
 * `requestReveal()` cuộn tới nhóm lỗi đầu tiên sau khi kiểm lỗi.
 */
export function useProcurementRequestSectionNav(
  t: Translate,
  input: ProcurementRequestSectionNavInput,
) {
  const { attachments, documentId, pendingCount, filesDemanded, ...rest } =
    input;
  const { count: attachmentCount, loading: attachmentsLoading } =
    useAttachmentCount(attachments, documentId, pendingCount);
  // Danh sách tệp đang tải thì chưa kết luận thiếu; server vẫn chặn.
  const noFiles = !!attachments && !attachmentsLoading && attachmentCount === 0;
  const attachmentError = !!filesDemanded && noFiles;
  const bodyRef = React.useRef<HTMLDivElement>(null);
  const states = procurementRequestSectionStates({
    ...rest,
    withAttachments: !!attachments,
    attachmentCount,
    attachmentError,
  });
  const firstError = states.find(
    ([, s]) => s.status === V2SectionStatus.ERROR,
  )?.[0];

  // Kiểm lỗi cập nhật state rồi mới render: cuộn sau lần render đó, đọc nhóm lỗi mới nhất qua ref.
  const [tick, setTick] = React.useState(0);
  const latest = React.useRef(firstError);
  React.useLayoutEffect(() => {
    latest.current = firstError;
  });
  React.useEffect(() => {
    if (!tick || !latest.current || !bodyRef.current) return;
    revealV2Section(latest.current, bodyRef.current);
  }, [tick]);

  const items: V2SectionNavItem[] = states.map(([key, s]) => ({
    key,
    label: t(`v2.procurement.sectionNav.${key}`, LABEL_FALLBACK[key]),
    icon: ICONS[key],
    status: s.status,
    progress: s.progress,
    hint:
      s.missing
        .map((code) => t(`v2.procurement.sectionNav.missing.${code}`))
        .join(", ") || undefined,
  }));

  return {
    bodyRef,
    items,
    attachmentCount,
    attachmentError,
    noFiles,
    requestReveal: () => setTick((n) => n + 1),
  };
}
