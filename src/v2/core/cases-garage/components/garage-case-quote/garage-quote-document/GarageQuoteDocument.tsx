import type * as React from "react";
import { formatDateTimeParts } from "@/v2/shared/components/atoms/v2-table-date-cell";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail } from "../../../cases";
import { GarageQuoteInfoGrid } from "../garage-quote-info-grid";
import {
  GarageQuoteLineKind,
  GarageQuoteLinesTable,
  splitGarageQuoteLines,
} from "../garage-quote-lines-table";
import { GarageQuoteSignatures } from "../garage-quote-signatures";
import { GarageQuoteSummary } from "../garage-quote-summary";

export interface GarageQuoteDocumentProps {
  record: GarageCaseDetail;
  /** Đầu công ty do tầng app ghép vào vì dữ liệu thuộc module Hồ sơ công ty. */
  letterhead?: React.ReactNode;
  /** Cơ cấu chi phí (tải riêng), nằm giữa bảng hạng mục và tổng kết. */
  children?: React.ReactNode;
}

/** Bản xem trước báo giá của một phiếu dịch vụ, chỉ xem. */
export function GarageQuoteDocument({
  record,
  letterhead,
  children,
}: GarageQuoteDocumentProps) {
  const { t } = useV2Translation();
  const { parts, services } = splitGarageQuoteLines(record.services);
  const date = formatDateTimeParts(record.receivedAt ?? record.issuedAt)?.date;

  return (
    <V2Stack
      gap="md"
      className="w-full rounded-xl border border-border-light p-3 md:p-5"
      data-testid="garage-quote-document"
    >
      {letterhead}
      <V2Stack
        gap="xs"
        className="items-center border-y border-border-light py-3 text-center"
      >
        <V2Text variant="body" weight="bold" className="uppercase">
          {t("v2.garageCases.quote.title", "Sổ báo giá")}
        </V2Text>
        <V2Text variant="caption" color="muted">
          {t("v2.garageCases.quote.caseNo", "Số phiếu")}: {record.caseCode}
          {" · "}
          {t("v2.garageCases.quote.date", "Ngày")}: {date ?? "—"}
        </V2Text>
      </V2Stack>
      <GarageQuoteInfoGrid record={record} />
      <GarageQuoteLinesTable kind={GarageQuoteLineKind.PARTS} lines={parts} />
      <GarageQuoteLinesTable
        kind={GarageQuoteLineKind.SERVICES}
        lines={services}
      />
      {children}
      <GarageQuoteSummary record={record} />
      <GarageQuoteSignatures />
    </V2Stack>
  );
}
