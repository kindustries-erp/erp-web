import { Car } from "lucide-react";
import {
  V2CopyButton,
  V2Icon,
  V2Stack,
  V2TableText,
  V2Text,
} from "@/v2/shared/components";
import type { DebtTranslate } from "./debtTable.amounts";

export interface DebtVehicleCellProps {
  t: DebtTranslate;
  plate: string;
  chassis?: string;
  /** Hiện icon xe khi dòng có biển số thật (không hiện cho nhãn thay thế "Không biển số"). */
  showIcon?: boolean;
  /** Truyền khi cột là `groupLabel` (gộp theo xe) để giữ nút mở drawer chi tiết. */
  onDetailClick?: () => void;
}

const COPY_CLASS =
  "h-4 w-4 shrink-0 opacity-0 group-hover/line:opacity-100 focus-visible:opacity-100";

/** Biển số xe (kèm icon Car) và số khung trong cột Xe. */
export function DebtVehicleCell({
  t,
  plate,
  chassis = "",
  showIcon = true,
  onDetailClick,
}: DebtVehicleCellProps) {
  const cleanPlate = plate.trim();
  const cleanChassis = chassis.trim();

  if (!cleanPlate && !cleanChassis) {
    return (
      <V2Text as="span" variant="caption" color="muted">
        —
      </V2Text>
    );
  }

  return (
    <V2Stack className="w-full min-w-0">
      <V2Stack className="flex-row items-center gap-1 min-w-0">
        {showIcon && cleanPlate && (
          <V2Icon icon={Car} size={12} className="shrink-0 text-muted-fg" />
        )}
        {onDetailClick ? (
          <V2TableText
            text={cleanPlate || "—"}
            enableCopy={Boolean(cleanPlate)}
            onDetailClick={onDetailClick}
            textClassName={cleanPlate ? "font-mono" : undefined}
          />
        ) : (
          <V2Text
            as="span"
            variant="caption"
            truncate
            className={cleanPlate ? "font-mono" : undefined}
          >
            {cleanPlate || "—"}
          </V2Text>
        )}
      </V2Stack>
      {cleanChassis && (
        <V2Stack className="flex-row items-center gap-1 group/line min-w-0">
          <V2Text
            as="span"
            variant="caption"
            color="muted"
            truncate
            className="font-mono"
          >
            {cleanChassis}
          </V2Text>
          <V2CopyButton
            value={cleanChassis}
            label={t("v2.debts.cells.copyChassis", "Sao chép số khung")}
            className={COPY_CLASS}
          />
        </V2Stack>
      )}
    </V2Stack>
  );
}

/** Hãng xe và dòng xe trong cột Hãng / Dòng xe. */
export function DebtVehicleInfoCell({
  brand = "",
  model = "",
}: {
  brand?: string;
  model?: string;
}) {
  const cleanBrand = brand.trim();
  const cleanModel = model.trim();
  if (!cleanBrand && !cleanModel) {
    return (
      <V2Text as="span" variant="caption" color="muted">
        —
      </V2Text>
    );
  }
  return (
    <V2Stack className="w-full min-w-0">
      <V2Text as="span" variant="caption" weight="semibold" truncate>
        {cleanBrand || "—"}
      </V2Text>
      {cleanModel && (
        <V2Text as="span" variant="caption" color="muted" truncate>
          {cleanModel}
        </V2Text>
      )}
    </V2Stack>
  );
}
