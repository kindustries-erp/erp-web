import * as React from "react";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { HomeIntentView } from "../home-intent-list/HomeIntentList.type";

export interface HomeIntentPickerProps {
  intents: HomeIntentView[];
  /** Id câu đang chọn; `null` là chưa chọn. */
  value: string | null;
  onChange: (intentId: string | null) => void;
  className?: string;
}

/** Ô chọn việc muốn làm: gõ không dấu để tìm, chọn xong thì sơ đồ làm nổi đường đi. */
export const HomeIntentPicker: React.FC<HomeIntentPickerProps> = ({
  intents,
  value,
  onChange,
  className,
}) => {
  const { t } = useV2Translation();
  const options = React.useMemo(
    () =>
      intents.map((intent) => ({
        value: intent.id,
        label: intent.question,
        description: t(`v2.home.process.status.${intent.status}`),
      })),
    [intents, t],
  );
  return (
    <V2Combobox
      options={options}
      value={value}
      onValueChange={onChange}
      clearable
      placeholder={t("v2.home.process.pickerPlaceholder")}
      searchPlaceholder={t("v2.home.process.searchPlaceholder")}
      emptyLabel={t("v2.home.process.intentsEmpty")}
      aria-label={t("v2.home.process.intentsTitle")}
      className={className}
    />
  );
};
