import { DrawerSection, V2Stack } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail } from "../../../cases";
import type {
  GarageCaseEntryDraft,
  GarageCaseEntryErrors,
} from "../garageCaseEntryDraft.helper";
import type { GarageCaseHeaderDraft } from "../garageCaseEntryHeader.helper";
import {
  activeGarageCaseLines,
  type GarageCaseEntryLineDraft,
} from "../garageCaseEntryLines.helper";
import "../garageCaseEntry.locale";
import { GarageCaseEntryHeader } from "../garage-case-entry-header";
import { GarageCaseEntryLines } from "../garage-case-entry-lines";

/** Bản nháp đang sửa và các thao tác, do tầng module cấp. */
export interface GarageCaseEntryForm {
  draft: GarageCaseEntryDraft;
  errors: GarageCaseEntryErrors | null;
  onHeaderChange: (header: GarageCaseHeaderDraft) => void;
  onLinesChange: (lines: GarageCaseEntryLineDraft[]) => void;
  onAddLine: (productTypeCode?: string) => void;
}

export interface GarageCaseEntryRevertTarget {
  lineId?: string;
  fields?: string[];
}

export interface GarageCaseEntryViewProps {
  record: GarageCaseDetail;
  /** Có là đang sửa; bỏ trống là chỉ xem. */
  form?: GarageCaseEntryForm;
  /** Về giá trị KGara (chỉ khi xem); bỏ trống thì ẩn nút. */
  onRevert?: (target: GarageCaseEntryRevertTarget) => void;
}

/** Chế độ Nhập liệu: thông tin phiếu và bảng hạng mục, mỗi phần một section thu gọn được. */
export function GarageCaseEntryView({
  record,
  form,
  onRevert,
}: GarageCaseEntryViewProps) {
  const { t } = useV2Translation();
  return (
    <V2Stack gap="sm" data-testid="garage-case-entry-view">
      <DrawerSection
        collapsible
        title={t("v2.garageCaseEntry.headerTitle", "Thông tin phiếu")}
      >
        <GarageCaseEntryHeader
          record={record}
          draft={form?.draft.header}
          errors={form?.errors?.header}
          onChange={form?.onHeaderChange}
          onRevert={onRevert && ((key) => onRevert({ fields: [key] }))}
        />
      </DrawerSection>
      <DrawerSection
        collapsible
        title={t("v2.garageCaseEntry.linesTitle", "Hạng mục")}
        count={
          (form?.draft.lines ?? activeGarageCaseLines(record.services)).length
        }
      >
        <GarageCaseEntryLines
          lines={record.services}
          drafts={form?.draft.lines}
          errors={form?.errors?.lines}
          onChange={form?.onLinesChange}
          onAdd={form?.onAddLine}
          onRevertLine={onRevert && ((lineId) => onRevert({ lineId }))}
        />
      </DrawerSection>
    </V2Stack>
  );
}
