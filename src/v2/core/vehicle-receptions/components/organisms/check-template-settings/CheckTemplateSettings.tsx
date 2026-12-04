import * as React from "react";
import { Plus } from "lucide-react";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  CheckTemplate,
  CheckTemplateSection,
  CheckTemplateTree,
} from "../../../domain/types/vehicleReception.types";
import { CheckTemplateRow } from "./CheckTemplateRow";

export interface CheckTemplateSettingsProps {
  tree: CheckTemplateTree;
  /** Đang lưu: khóa các nút để tránh bấm chồng */
  busy?: boolean;
  onAddSection: () => void;
  onAddItem: (section: CheckTemplateSection) => void;
  onAddAngle: () => void;
  onEdit: (row: CheckTemplate) => void;
  onDelete: (row: CheckTemplate) => void;
  /** Đổi chỗ trong cùng nhóm anh em `siblings` */
  onMove: (
    row: CheckTemplate,
    siblings: CheckTemplate[],
    delta: -1 | 1,
  ) => void;
}

/** Cấu hình khối, hạng mục và góc chụp của phiếu tiếp nhận. */
export const CheckTemplateSettings: React.FC<CheckTemplateSettingsProps> = ({
  tree,
  busy,
  onAddSection,
  onAddItem,
  onAddAngle,
  onEdit,
  onDelete,
  onMove,
}) => {
  const { t } = useV2Translation();
  const k = (key: string) => t(`v2.vehicleReceptions.settings.${key}`);
  const row = (
    r: CheckTemplate,
    list: CheckTemplate[],
    i: number,
    extra?: React.ReactNode,
  ) => (
    <CheckTemplateRow
      key={r.id}
      row={r}
      extra={extra}
      isFirst={i === 0}
      isLast={i === list.length - 1}
      disabled={busy}
      onEdit={onEdit}
      onDelete={onDelete}
      onMove={(target, delta) => onMove(target, list, delta)}
    />
  );
  const rows = (list: CheckTemplate[]) => list.map((r, i) => row(r, list, i));
  const addButton = (label: string, onClick: () => void, testId: string) => (
    <V2Button
      type="button"
      variant="outline"
      size="sm"
      disabled={busy}
      onClick={onClick}
      data-testid={testId}
      className="min-h-[44px] gap-1 sm:min-h-8"
    >
      <Plus className="h-4 w-4" />
      {label}
    </V2Button>
  );

  return (
    <div className="flex flex-col gap-4" data-testid="check-template-settings">
      <DrawerSection
        title={k("sections")}
        titleExtra={addButton(k("addSection"), onAddSection, "add-section")}
      >
        <div className="flex flex-col gap-3">
          {tree.sections.map((s, i) => (
            <div
              key={s.id}
              className="rounded-md border border-border px-3 py-1"
            >
              {row(
                s,
                tree.sections,
                i,
                <V2Badge variant="outline" size="xs">
                  {t(`v2.vehicleReceptions.resultType.${s.resultType}`)}
                </V2Badge>,
              )}
              <div className="ml-4 border-l border-border pl-3">
                {rows(s.items)}
                <div className="py-1.5">
                  {addButton(
                    k("addItem"),
                    () => onAddItem(s),
                    `add-item-${s.code}`,
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </DrawerSection>
      <DrawerSection
        title={k("photoAngles")}
        titleExtra={addButton(k("addAngle"), onAddAngle, "add-angle")}
      >
        <div className="flex flex-col">{rows(tree.photoAngles)}</div>
      </DrawerSection>
    </div>
  );
};
CheckTemplateSettings.displayName = "CheckTemplateSettings";
