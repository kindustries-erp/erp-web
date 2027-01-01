import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2CheckboxRow } from "@/v2/shared/components/atoms/v2-checkbox-row";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2LeadInfoEditor } from "../../leadinfo/V2StandardTable.leadinfo.hook";

/** Chọn thông tin cho khối nổi bên trái; đủ số lượng thì khóa các ô còn lại. */
export function V2TableLeadInfoSection({
  options,
  selectedKeys,
  max,
  toggle,
  reset,
  isCustomized,
}: V2LeadInfoEditor) {
  const { t } = useV2Translation();
  const isFull = selectedKeys.length >= max;
  return (
    <V2Stack data-testid="lead-info-section">
      <DrawerSection
        title={t("v2.table.leadInfoTitle", "Thông tin nổi bên trái")}
        titleExtra={
          <V2Text
            as="span"
            variant="caption"
            weight="semibold"
            data-testid="lead-info-count"
          >
            {selectedKeys.length}/{max}
          </V2Text>
        }
        bodyClassName="flex flex-col gap-2"
      >
        <V2Text variant="body-sm" color="muted">
          {t("v2.table.leadInfoHint", { max })}
        </V2Text>
        <V2Stack className="grid grid-cols-2 gap-x-2 gap-y-0">
          {options.map(({ key, label }) => {
            const checked = selectedKeys.includes(key);
            return (
              <V2CheckboxRow
                key={key}
                checked={checked}
                disabled={!checked && isFull}
                onToggle={() => toggle(key)}
              >
                <V2Text as="span" variant="body-sm" truncate>
                  {label}
                </V2Text>
              </V2CheckboxRow>
            );
          })}
        </V2Stack>
        {isCustomized && (
          <V2Button
            type="button"
            variant="ghost"
            size="sm"
            className="self-start"
            onClick={reset}
          >
            {t("v2.table.leadInfoReset", "Về mặc định")}
          </V2Button>
        )}
      </DrawerSection>
    </V2Stack>
  );
}
