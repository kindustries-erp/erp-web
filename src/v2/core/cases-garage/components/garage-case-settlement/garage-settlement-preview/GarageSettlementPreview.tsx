import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2FlowIssues } from "@/v2/shared/components/molecules/v2-flow-issues";
import type { FlowResult } from "@/v2/shared/api/flowResult";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { settlementEffectTexts } from "../garageCaseSettlement.helper";
import type {
  GarageSettlementLine,
  GarageSettlementResult,
} from "../garageCaseSettlement.type";

const KEY = "v2.garageCaseSettlement.preview";

export interface GarageSettlementPreviewProps {
  title: "save" | "confirm";
  direction: GarageSettlementLine["direction"];
  /** Lựa chọn chưa hợp lệ: hiện câu này thay cho phần xem trước. */
  error?: string | null;
  result?: FlowResult<GarageSettlementResult>;
  loading: boolean;
  /** Câu lỗi khi không chạy thử được (hết quyền, mất mạng). */
  failure?: string | null;
}

/** Những gì sẽ được ghi, lấy từ chạy thử của API nên khớp với kết quả lưu. */
export function GarageSettlementPreview({
  title,
  direction,
  error,
  result,
  loading,
  failure,
}: GarageSettlementPreviewProps) {
  const { t } = useV2Translation();
  const blocked = result?.issues.some((i) => i.severity === "error");
  return (
    <V2Stack
      gap="xs"
      className="rounded-lg bg-muted/50 p-3"
      data-testid="settlement-preview"
    >
      <V2Text variant="body-sm" weight="semibold">
        {t(`${KEY}.${title}`)}
      </V2Text>
      {error || failure ? (
        <V2Text variant="body-sm" color="destructive" role="alert">
          {error || failure}
        </V2Text>
      ) : loading || !result ? (
        <V2Text variant="body-sm" color="muted" role="status">
          {t(`${KEY}.loading`)}
        </V2Text>
      ) : (
        <>
          {!blocked && (
            <ul className="list-disc space-y-0.5 pl-5">
              {settlementEffectTexts(result.data, direction, t).map((text) => (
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
          )}
          <V2FlowIssues issues={result.issues} />
        </>
      )}
    </V2Stack>
  );
}
