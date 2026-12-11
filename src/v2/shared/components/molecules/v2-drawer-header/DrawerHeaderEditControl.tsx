import * as React from "react";
import { ArrowLeft } from "lucide-react";
import { AppTooltip } from "@/v2/shared/components/atoms";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2PopoverSide } from "@/v2/shared/types/v2-popover.type";

const EDIT_BTN_CLASS = "hidden h-7 px-2.5 py-0 sm:inline-flex";
const BACK_BTN_CLASS = "h-7 px-2 sm:px-2.5 py-0 inline-flex items-center gap-1";
const DIVIDER_CLASS =
  "h-4 w-px bg-border/70 dark:bg-white/[0.08] mx-1 hidden sm:block shrink-0";

export interface DrawerHeaderEditControlProps {
  isEditing: boolean;
  onToggleEdit?: () => void;
  onCancelEdit?: () => void;
}

/** Nút chuyển đổi View ↔ Edit trên header drawer (kèm thanh phân cách dọc). */
export const DrawerHeaderEditControl: React.FC<
  DrawerHeaderEditControlProps
> = ({ isEditing, onToggleEdit, onCancelEdit }) => {
  const { t } = useV2Translation();

  if (!isEditing && onToggleEdit) {
    const editLabel = t("v2.drawer.edit", "Chỉnh sửa");
    const editAria = t("v2.drawer.editMode", "Chuyển sang chế độ chỉnh sửa");
    return (
      <>
        <AppTooltip
          content={editAria}
          side={V2PopoverSide.BOTTOM}
          triggerOnFocus={false}
        >
          <V2Button
            type="button"
            variant="drawer-edit"
            onClick={onToggleEdit}
            aria-label={editAria}
            className={EDIT_BTN_CLASS}
          >
            {editLabel}
          </V2Button>
        </AppTooltip>
        <div
          data-testid="v2-drawer-header-divider"
          className={DIVIDER_CLASS}
          aria-hidden="true"
        />
      </>
    );
  }

  if (isEditing && onCancelEdit) {
    const backLabel = t("v2.drawer.backToView", "Về chế độ xem");
    const backAria = t("v2.drawer.backToViewAria", "Quay lại chế độ xem");
    return (
      <>
        <AppTooltip
          content={backAria}
          side={V2PopoverSide.BOTTOM}
          triggerOnFocus={false}
        >
          <V2Button
            type="button"
            variant="drawer-edit"
            onClick={onCancelEdit}
            aria-label={backAria}
            leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
            className={BACK_BTN_CLASS}
          >
            <V2Text
              as="span"
              variant="body-sm"
              className="hidden sm:inline leading-none text-inherit"
            >
              {backLabel}
            </V2Text>
          </V2Button>
        </AppTooltip>
        <div
          data-testid="v2-drawer-header-divider"
          className={DIVIDER_CLASS}
          aria-hidden="true"
        />
      </>
    );
  }

  return null;
};
