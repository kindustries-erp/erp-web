import { FileText, PencilLine } from "lucide-react";
import {
  V2TabBar,
  V2TabBarVariant,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
export enum GarageCaseQuoteMode {
  ENTRY = "entry",
  DOCUMENT = "document",
}

export interface GarageCaseQuoteModeSwitchProps {
  value: GarageCaseQuoteMode;
  onChange: (mode: GarageCaseQuoteMode) => void;
}

/** Hai nút ở góc phải chế độ Chi tiết báo giá: Nhập liệu và Xem phiếu. */
export function GarageCaseQuoteModeSwitch({
  value,
  onChange,
}: GarageCaseQuoteModeSwitchProps) {
  const { t } = useV2Translation();
  return (
    <V2TabBar
      variant={V2TabBarVariant.BUTTON_GROUP}
      activeTabKey={value}
      onTabChange={(key) => onChange(key as GarageCaseQuoteMode)}
      tabs={[
        {
          key: GarageCaseQuoteMode.ENTRY,
          label: t("v2.garageCases.caseDrawer.quoteModes.entry", "Nhập liệu"),
          icon: PencilLine,
          alwaysShowIcon: true,
        },
        {
          key: GarageCaseQuoteMode.DOCUMENT,
          label: t(
            "v2.garageCases.caseDrawer.quoteModes.document",
            "Xem phiếu",
          ),
          icon: FileText,
          alwaysShowIcon: true,
        },
      ]}
    />
  );
}
