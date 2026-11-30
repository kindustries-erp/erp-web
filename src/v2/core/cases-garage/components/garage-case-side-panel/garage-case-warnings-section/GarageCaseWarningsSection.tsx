import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { GarageCaseWarningList } from "../../garage-cases-table/garage-case-warning-cell";

/** Cảnh báo dữ liệu của phiếu; không có cảnh báo thì không hiện khối. */
export function GarageCaseWarningsSection({
  codes,
}: {
  codes: readonly string[];
}) {
  const { t } = useV2Translation();
  if (!codes.length) return null;
  return (
    <DrawerSection
      title={t("v2.garageCaseSidePanel.warnings.title", "Cảnh báo dữ liệu")}
      count={codes.length}
      className="border-warn-fg"
    >
      <GarageCaseWarningList codes={codes} />
    </DrawerSection>
  );
}
