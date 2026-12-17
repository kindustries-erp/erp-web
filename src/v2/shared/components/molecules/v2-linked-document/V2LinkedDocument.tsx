import * as React from "react";
import { PanelRightOpen } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2CopyButton } from "@/v2/shared/components/atoms/v2-copy-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface V2LinkedDocumentProps {
  /** Số chứng từ liên kết. */
  code: string;
  /** Mở chứng từ liên kết; thiếu thì chỉ hiện chữ và nút sao chép. */
  onOpen?: () => void;
  /** Nhãn trạng thái đứng trước số chứng từ. */
  status?: React.ReactNode;
  "data-testid"?: string;
}

/**
 * Chứng từ liên kết trong dòng thông tin của drawer. Khác ô bảng `V2TableText` (icon chỉ hiện khi rê chuột, chữ dài bị cắt):
 * gạch chân và icon luôn hiện để nhận ra liên kết ngay, số hiện đủ, thiếu chỗ thì trạng thái xuống dòng.
 */
export const V2LinkedDocument: React.FC<V2LinkedDocumentProps> = ({
  code,
  onOpen,
  status,
  "data-testid": testId,
}) => {
  const { t } = useV2Translation();
  return (
    <V2Text
      as="span"
      className="inline-flex max-w-full flex-wrap items-center justify-end gap-x-1.5 gap-y-1"
      data-testid={testId}
    >
      {status}
      <V2Text as="span" className="inline-flex items-center gap-1">
        {onOpen ? (
          <V2Button
            type="button"
            variant="link"
            size="xs"
            title={t("v2.table.openDrawer", "Mở bản ghi liên kết")}
            className="h-auto gap-1 whitespace-nowrap p-0 text-[length:inherit] font-medium text-success underline underline-offset-4"
            onClick={onOpen}
          >
            {code}
            <PanelRightOpen className="h-3.5 w-3.5 shrink-0" aria-hidden />
          </V2Button>
        ) : (
          <V2Text as="span" className="whitespace-nowrap font-medium">
            {code}
          </V2Text>
        )}
        <V2CopyButton value={code} label={t("v2.table.copy", "Sao chép")} />
      </V2Text>
    </V2Text>
  );
};
V2LinkedDocument.displayName = "V2LinkedDocument";
