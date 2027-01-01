import type * as React from "react";
import { Unlink } from "lucide-react";
import { V2Button, V2CheckboxRow, V2Text } from "@/v2/shared/components";
import type { SheetGridEditor } from "../../../domain/types/sheetGrid.types";

interface SheetGridEditorExtraProps {
  editor: Extract<SheetGridEditor, { type: "select" }>;
  /** Ô đang có giá trị nên gỡ được. */
  filled: boolean;
  more: boolean;
  onMoreChange: (more: boolean) => void;
  onClear: () => void;
}

/** Phần giữa ô tìm và danh sách: hiện thêm lựa chọn ít dùng, gỡ giá trị đang có. */
export const SheetGridEditorExtra: React.FC<SheetGridEditorExtraProps> = ({
  editor,
  filled,
  more,
  onMoreChange,
  onClear,
}) => {
  const canShowMore =
    editor.moreLabel !== undefined && editor.options.some((o) => o.extra);
  const canClear = editor.clearLabel !== undefined && filled;
  if (!canShowMore && !canClear) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-1">
      {canShowMore && (
        <V2CheckboxRow
          ariaLabel={editor.moreLabel!}
          checked={more}
          onToggle={() => onMoreChange(!more)}
        >
          <V2Text as="span" variant="body-sm">
            {editor.moreLabel}
          </V2Text>
        </V2CheckboxRow>
      )}
      {canClear && (
        <V2Button
          size="sm"
          variant="outline"
          onClick={onClear}
          leftIcon={<Unlink className="h-3.5 w-3.5" />}
        >
          {editor.clearLabel}
        </V2Button>
      )}
    </div>
  );
};
SheetGridEditorExtra.displayName = "SheetGridEditorExtra";
