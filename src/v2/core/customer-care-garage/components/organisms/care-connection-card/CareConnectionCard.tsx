import {
  V2DrawerRowList,
  V2Panel,
  V2TableDateCell,
  V2Text,
} from "@/v2/shared/components";
import { V2BadgeVariant } from "@/v2/shared/components/atoms/v2-badge";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useZaloConnectionQuery } from "../../../api/queries/useCustomerCareQueries";
import { CareBadge, careKey } from "../care-tables/careColumns.shared";

const STATUS_VARIANT = {
  OK: V2BadgeVariant.SUCCESS,
  TOKEN_INVALID: V2BadgeVariant.DESTRUCTIVE,
  NOT_CONFIGURED: V2BadgeVariant.WARNING,
} as const;

/** Trạng thái kết nối Zalo OA (không hiển thị token). */
export function CareConnectionCard() {
  const { t } = useV2Translation();
  const c = (key: string, fallback: string) =>
    t(careKey(`connection.${key}`), fallback);
  const { data } = useZaloConnectionQuery();

  return (
    <V2Panel
      title={c("title", "Kết nối Zalo OA")}
      badge={
        data ? (
          <CareBadge
            variant={STATUS_VARIANT[data.status]}
            text={c(data.status, data.status)}
          />
        ) : undefined
      }
    >
      {data && (
        <V2DrawerRowList
          rows={[
            {
              key: "mode",
              label: c("mode", "Chế độ gửi"),
              value: c(data.sendMode, data.sendMode),
            },
            {
              key: "expiresAt",
              label: c("expiresAt", "Token hết hạn lúc"),
              value: <V2TableDateCell date={data.expiresAt} />,
            },
            {
              key: "lastRefreshAt",
              label: c("lastRefreshAt", "Làm mới lần cuối"),
              value: <V2TableDateCell date={data.lastRefreshAt} />,
            },
            {
              key: "lastError",
              label: c("lastError", "Lỗi gần nhất"),
              hidden: !data.lastError,
              multiline: 3,
              value: (
                <V2Text as="span" className="break-words text-destructive">
                  {data.lastError}
                </V2Text>
              ),
            },
          ]}
        />
      )}
    </V2Panel>
  );
}
