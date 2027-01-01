import { V2Text } from "@/v2/shared/components/atoms";
import {
  V2AlertBanner,
  V2AlertBannerTone,
} from "@/v2/shared/components/molecules/v2-alert-banner";
import type { PayrollSheet } from "../../../domain/payroll.types";
import { usePayrollText } from "../../../hooks/usePayrollText";

const MAX_NAMES = 5;

/** Việc còn thiếu trước khi chốt, và người chưa có hồ sơ lương. */
export function PayrollSheetNotices({ sheet }: { sheet: PayrollSheet }) {
  const p = usePayrollText();
  const { blockers, missing } = sheet;
  const first = missing
    .slice(0, MAX_NAMES)
    .map((e) => e.fullName)
    .join(", ");
  const names =
    missing.length > MAX_NAMES
      ? p("sheet.andMore", { names: first, count: missing.length - MAX_NAMES })
      : first;
  return (
    <>
      {blockers.length > 0 && (
        <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
          <V2Text
            as="p"
            variant="body-sm"
            color="inherit"
            className="font-medium"
          >
            {p("sheet.blockers")}
          </V2Text>
          <ul className="list-disc pl-5">
            {blockers.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </V2AlertBanner>
      )}
      {missing.length > 0 && (
        <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
          {p("sheet.missing", { count: missing.length, names })}
        </V2AlertBanner>
      )}
    </>
  );
}
