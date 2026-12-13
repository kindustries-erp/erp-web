import * as React from "react";
import { Check, ChevronDown, Settings2 } from "lucide-react";
import { V2Button, V2Dropdown, V2Icon, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { GarageCaseListItem } from "../../../cases";
import type { GarageCaseColumnContext } from "../GarageCaseColumns.type";
import { useClassificationCell } from "./GarageCaseClassificationCell.hook";

export interface GarageCaseClassificationCellProps {
  item: GarageCaseListItem;
  categories: GarageCaseColumnContext["categories"];
  locale: string;
  canUpdate: boolean;
  saving?: boolean;
  onChange: GarageCaseColumnContext["onChangeConfig"];
  onOpenDetail: () => void;
}

/** Phân loại ERP, đổi ngay trên dòng. */
export function GarageCaseClassificationCell(
  props: GarageCaseClassificationCellProps,
) {
  const { t } = useV2Translation();
  const { label, title, editable, options, selectedId, select } =
    useClassificationCell(props);
  const [activated, setActivated] = React.useState(false);
  const [open, setOpen] = React.useState(false);

  const trigger = (
    <V2Button
      type="button"
      variant="outline"
      size="xs"
      title={title}
      disabled={!editable}
      isLoading={props.saving}
      className={cn(
        "max-w-full gap-1",
        !label && "border-dashed text-muted-fg",
      )}
      onClick={(event) => {
        event.stopPropagation();
        if (!activated) {
          setActivated(true);
          setOpen(true);
        }
      }}
    >
      <V2Text as="span" variant="caption" color="inherit" truncate>
        {label ??
          t("v2.garageCases.classification.unclassified", "Chưa phân loại")}
      </V2Text>
      {editable && <V2Icon icon={ChevronDown} size={10} />}
    </V2Button>
  );
  if (!editable) {
    // Nút khóa không nhận chuột, bọc ngoài để vẫn xem được lý do.
    return (
      <V2Text as="span" title={title} className="flex min-w-0 justify-center">
        {trigger}
      </V2Text>
    );
  }
  if (!activated) return trigger;

  const check = (id: string | null) =>
    id === selectedId ? <V2Icon icon={Check} size={14} /> : undefined;
  return (
    <V2Dropdown
      align="center"
      open={open}
      onOpenChange={setOpen}
      title={t("v2.garageCases.columns.classification", "Phân loại ERP")}
      trigger={trigger}
      groups={[
        {
          items: [
            ...options.map((option) => ({
              key: option.id,
              label: option.label,
              icon: check(option.id),
              onClick: () => select(option.id),
            })),
            {
              key: "unclassified",
              label: t("v2.garageCases.classification.clear", "Bỏ phân loại"),
              icon: check(null),
              onClick: () => select(null),
            },
          ],
        },
        {
          items: [
            {
              key: "detail",
              label: t(
                "v2.garageCases.classification.openDetail",
                "Mở chi tiết phiếu",
              ),
              icon: <V2Icon icon={Settings2} size={14} />,
              onClick: props.onOpenDetail,
            },
          ],
        },
      ]}
    />
  );
}
