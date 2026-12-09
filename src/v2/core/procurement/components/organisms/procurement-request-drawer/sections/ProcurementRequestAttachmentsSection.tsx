import { DrawerSection, V2AttachmentsPanel } from "@/v2/shared/components";
import { V2Text } from "@/v2/shared/components/atoms";
import {
  V2Combobox,
  V2PendingFilesField,
} from "@/v2/shared/components/molecules";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { ProcurementDrawerAttachments } from "../../../../procurement.drawer.type";

/** Trạng thái không còn thêm/xóa tệp (khớp policy phía API). */
const LOCKED_STATUSES = new Set(["CANCELLED", "CLOSED"]);

export interface ProcurementRequestAttachmentsSectionProps {
  attachments: ProcurementDrawerAttachments;
  /** null khi đang tạo mới: chọn tệp chờ, tải lên sau khi lưu */
  documentId: string | null;
  status: string;
  canUpdate: boolean;
  saving: boolean;
  /** Số tệp hiện có, hiển thị cạnh tiêu đề */
  count: number;
  pendingFiles: File[];
  onAddPending: (files: File[]) => void;
  onRemovePending: (index: number) => void;
  /** Loại tài liệu của các tệp chờ */
  category?: string;
  onCategoryChange: (value: string) => void;
  /** Bắt buộc có tệp khi gửi duyệt */
  required?: boolean;
  /** Đã gửi duyệt mà chưa có tệp */
  error?: boolean;
}

/**
 * Nhóm tệp đính kèm của đề nghị mua (mục lục `attachments`). Tạo mới: tệp chờ.
 * Đã lưu: panel đính kèm, thêm/xóa ở mọi trạng thái trừ Hủy và Đóng.
 */
export function ProcurementRequestAttachmentsSection(
  props: ProcurementRequestAttachmentsSectionProps,
) {
  const { t } = useV2Translation();
  const { attachments, documentId } = props;

  return (
    <DrawerSection
      title={`${t("v2.procurement.sectionNav.attachments", "Tệp đính kèm")}${props.required ? " *" : ""}`}
      count={props.count}
      sectionKey="attachments"
    >
      {documentId ? (
        <V2AttachmentsPanel
          api={attachments.api(documentId)}
          maxFiles={attachments.maxFiles}
          canEdit={
            props.canUpdate &&
            !props.saving &&
            !LOCKED_STATUSES.has(props.status)
          }
        />
      ) : (
        <div className="flex flex-col gap-2">
          {attachments.categories && (
            <div className="flex items-center justify-between gap-2">
              <V2Text as="span" variant="caption" className="text-muted-fg">
                {t("v2.attachmentsPanel.category", "Loại tài liệu")}
              </V2Text>
              <V2Combobox
                options={attachments.categories.map((value) => ({
                  value,
                  label: t(`v2.attachmentsPanel.categories.${value}`, value),
                }))}
                value={props.category ?? attachments.categories[0]}
                onValueChange={(value) =>
                  value && props.onCategoryChange(value)
                }
                searchable={false}
                clearable={false}
                aria-label={t("v2.attachmentsPanel.category", "Loại tài liệu")}
                className="w-[150px]"
              />
            </div>
          )}
          <V2PendingFilesField
            files={props.pendingFiles}
            onAdd={props.onAddPending}
            onRemove={props.onRemovePending}
            maxFiles={attachments.maxFiles}
            disabled={props.saving}
          />
        </div>
      )}
      {props.error && (
        <V2Text as="p" variant="caption" role="alert" className="text-danger">
          {t(
            "v2.procurement.attachments.required",
            "Đính kèm ít nhất 1 tệp trước khi gửi duyệt",
          )}
        </V2Text>
      )}
    </DrawerSection>
  );
}
