import { V2Button, V2Input, V2Text } from "@/v2/shared/components/atoms";
import {
  V2Combobox,
  V2Modal,
  V2TableSelectCheckbox,
  type V2ComboboxOption,
} from "@/v2/shared/components/molecules";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { AiNewItemDraft } from "../../../aiHub.type";

export interface AiNewItemsModalProps {
  open: boolean;
  drafts: AiNewItemDraft[];
  /** Nhóm hàng của danh mục (module cấp, vd nhóm hàng garage) */
  itemTypeOptions: V2ComboboxOption[];
  creating: boolean;
  error: string | null;
  onUpdate: (key: string, patch: Partial<AiNewItemDraft>) => void;
  onConfirm: () => void;
  onSkip: () => void;
  onCancel: () => void;
}

/** Hỏi tạo mã cho các món chưa có trong kho: tick món cần tạo, sửa tên, mã, nhóm trước khi tạo. */
export function AiNewItemsModal({
  open,
  drafts,
  itemTypeOptions,
  creating,
  error,
  onUpdate,
  onConfirm,
  onSkip,
  onCancel,
}: AiNewItemsModalProps) {
  const { t } = useV2Translation();
  const selectedCount = drafts.filter((d) => d.selected).length;
  return (
    <V2Modal
      open={open}
      onOpenChange={(next) => !next && !creating && onCancel()}
      size="lg"
      className="z-[700]"
      overlayClassName="z-[699]"
      title={t("v2.aiHub.attachment.newItemsTitle", {
        defaultValue: "Có {{count}} mặt hàng chưa có trong kho",
        count: drafts.length,
      })}
      description={t(
        "v2.aiHub.attachment.newItemsMessage",
        "Chọn món muốn tạo mã mới. Món không chọn vẫn được điền vào bảng nhưng để trống mã.",
      )}
      footer={
        <div className="flex w-full flex-wrap justify-end gap-2">
          <V2Button variant="outline" disabled={creating} onClick={onCancel}>
            {t("v2.common.cancel", "Hủy")}
          </V2Button>
          <V2Button variant="outline" disabled={creating} onClick={onSkip}>
            {t("v2.aiHub.attachment.skipCreate", "Không tạo")}
          </V2Button>
          <V2Button
            variant="primary"
            isLoading={creating}
            disabled={selectedCount === 0}
            onClick={onConfirm}
          >
            {t("v2.aiHub.attachment.createItems", {
              defaultValue: "Tạo {{count}} mã hàng",
              count: selectedCount,
            })}
          </V2Button>
        </div>
      }
    >
      <ul className="flex flex-col gap-2">
        {drafts.map((draft) => (
          <li
            key={draft.key}
            data-testid="ai-new-item"
            className="grid grid-cols-[auto_1fr] items-center gap-2 rounded-lg border border-border p-2 sm:grid-cols-[auto_2fr_1fr_1fr]"
          >
            <V2TableSelectCheckbox
              checked={draft.selected}
              aria-label={t("v2.aiHub.attachment.selectItem", "Chọn món")}
              onCheckedChange={(selected) => onUpdate(draft.key, { selected })}
            />
            <V2Input
              aria-label={t("v2.aiHub.line.name", "Tên hàng")}
              value={draft.itemName}
              disabled={!draft.selected || creating}
              onChange={(e) =>
                onUpdate(draft.key, { itemName: e.target.value })
              }
            />
            <V2Input
              aria-label={t("v2.aiHub.line.code", "Mã hàng")}
              placeholder={t("v2.aiHub.attachment.autoCode", "Tự sinh mã")}
              value={draft.itemCode}
              disabled={!draft.selected || creating}
              className="col-start-2 sm:col-start-auto"
              onChange={(e) =>
                onUpdate(draft.key, { itemCode: e.target.value })
              }
            />
            <V2Combobox
              aria-label={t("v2.aiHub.attachment.itemType", "Nhóm hàng")}
              options={itemTypeOptions}
              value={draft.itemType}
              searchable={false}
              disabled={!draft.selected || creating}
              className="col-start-2 sm:col-start-auto"
              onValueChange={(v) => v && onUpdate(draft.key, { itemType: v })}
            />
          </li>
        ))}
      </ul>
      {error && (
        <V2Text role="alert" className="mt-2 text-xs text-destructive">
          {error}
        </V2Text>
      )}
    </V2Modal>
  );
}
