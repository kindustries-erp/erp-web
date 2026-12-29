import * as React from "react";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2FlowIssues } from "@/v2/shared/components/molecules/v2-flow-issues";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../garageCashflow.locale";
import {
  voucherImpactTexts,
  type GarageVoucherImpactState,
} from "./garageVoucherImpact.helper";

export interface GarageVoucherImpactProps {
  /** Câu giải thích của hộp xác nhận. */
  message: string;
  impact: GarageVoucherImpactState;
}

/** Nội dung hộp hủy phiếu, gỡ sao kê: câu giải thích và danh sách "Khi xác nhận" lấy từ chạy thử của API. */
export const GarageVoucherImpact: React.FC<GarageVoucherImpactProps> = ({
  message,
  impact: { data, isFetching, error },
}) => {
  const { t } = useV2Translation();
  const errors = data?.issues.filter((i) => i.severity === "error") ?? [];
  const texts = data && !errors.length ? voucherImpactTexts(data, t) : [];
  const note = isFetching ? "loading" : error ? "failed" : null;
  return (
    <V2Stack gap="sm">
      <V2Text variant="body-sm" color="muted">
        {message}
      </V2Text>
      {note ? (
        <V2Text
          variant="body-sm"
          color={note === "failed" ? "destructive" : "muted"}
          role={note === "failed" ? "alert" : "status"}
        >
          {t(`v2.garageCashflow.impact.${note}`)}
        </V2Text>
      ) : (
        texts.length > 0 && (
          <V2Stack
            gap="xs"
            className="rounded-lg bg-muted/50 p-3"
            data-testid="garage-voucher-impact"
          >
            <V2Text variant="body-sm" weight="semibold">
              {t("v2.garageCashflow.impact.title")}
            </V2Text>
            <ul className="list-disc space-y-0.5 pl-5">
              {texts.map((text) => (
                <li key={text}>
                  <V2Text
                    variant="body-sm"
                    className="break-words tabular-nums"
                  >
                    {text}
                  </V2Text>
                </li>
              ))}
            </ul>
          </V2Stack>
        )
      )}
      {!isFetching && <V2FlowIssues issues={errors} />}
    </V2Stack>
  );
};
GarageVoucherImpact.displayName = "GarageVoucherImpact";
