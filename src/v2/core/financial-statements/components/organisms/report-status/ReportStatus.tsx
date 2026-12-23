import type { StatementNoteCode } from "../../../domain/financialStatements.types";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface ReportStatusProps {
  isError: boolean;
  isLoading: boolean;
  /** Lệch thì hiện cảnh báo đỏ; `undefined` là không áp dụng. */
  balanced?: boolean;
  unbalancedKey?: string;
  empty?: boolean;
  notes?: StatementNoteCode[];
}

/** Trạng thái tải, cảnh báo lệch và ghi chú giới hạn số liệu của một báo cáo. */
export function ReportStatus({
  isError,
  isLoading,
  balanced,
  unbalancedKey = "unbalanced",
  empty,
  notes,
}: ReportStatusProps) {
  const { t } = useV2Translation();
  const s = (key: string) => t(`v2.financialStatements.${key}`);
  if (isError)
    return (
      <V2Text as="p" color="destructive">
        {s("loadError")}
      </V2Text>
    );
  if (isLoading)
    return (
      <V2Text as="p" color="muted">
        …
      </V2Text>
    );
  return (
    <div className="flex flex-col gap-1">
      {balanced === false && (
        <V2Text as="p" color="destructive" weight="semibold" role="alert">
          {s(unbalancedKey)}
        </V2Text>
      )}
      {balanced === true && !empty && (
        <V2Text as="p" color="success">
          {s("balanced")}
        </V2Text>
      )}
      {empty && (
        <V2Text as="p" color="muted">
          {s("empty")}
        </V2Text>
      )}
      {notes?.map((note) => (
        <V2Text key={note} variant="helper" as="p">
          {s(`notes.${note}`)}
        </V2Text>
      ))}
    </div>
  );
}
