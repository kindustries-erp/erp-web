import { V2Stack, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { garageCaseWarningText } from "../garageCaseWarning.config";

/** Danh sách cảnh báo dữ liệu kèm giải thích; dùng ở bảng và drawer. */
export function GarageCaseWarningList({ codes }: { codes: readonly string[] }) {
  const { t } = useV2Translation();
  return (
    <V2Stack gap="sm" role="list">
      {codes.map((code) => {
        const { label, hint } = garageCaseWarningText(code, t);
        return (
          <V2Stack key={code} role="listitem">
            <V2Text variant="body-sm" weight="semibold">
              {label}
            </V2Text>
            {hint && (
              <V2Text variant="caption" color="muted">
                {hint}
              </V2Text>
            )}
          </V2Stack>
        );
      })}
    </V2Stack>
  );
}
