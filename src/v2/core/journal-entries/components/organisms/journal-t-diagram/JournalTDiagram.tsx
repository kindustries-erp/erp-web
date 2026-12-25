import * as React from "react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { cn } from "@/v2/shared/utils/cn";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import { journalBookLabel } from "../../../domain/journalEntry";
import {
  INTER_BOOK_ACCOUNT,
  interBookBalance,
} from "../../../domain/journalTDiagram";
import { JournalTBook, type JournalTBookData } from "./JournalTBook";

export interface JournalTDiagramProps {
  /** Bút toán đang mở */
  current: JournalTBookData;
  /** Bút toán cặp cùng chứng từ ở sổ còn lại */
  pair?: JournalTBookData[];
  activeAccountId?: string | null;
  onPickAccount?: (accountId: string) => void;
  onOpenEntry?: (id: string) => void;
  t: (key: string, fallback?: string) => string;
}

const K = "v2.journalEntries.tDiagram";

/**
 * Sơ đồ chữ T: mỗi bút toán một chữ T. Chứng từ nằm ở hai sổ thì hai chữ T đặt cạnh nhau,
 * kèm dòng kiểm tài khoản chuyển giữa sổ.
 */
export function JournalTDiagram({
  current,
  pair = [],
  activeAccountId,
  onPickAccount,
  onOpenEntry,
  t,
}: JournalTDiagramProps) {
  const [view, setView] = React.useState("all");
  // Sổ có hóa đơn luôn đứng trước để vị trí không đổi khi mở qua lại hai bút toán
  const books = [current, ...pair].sort(
    (a, b) => (b.invoiceFlag ?? -1) - (a.invoiceFlag ?? -1),
  );
  const paired = books.length > 1;
  const chosen = paired ? books.filter((b) => b.id === view) : [];
  const shown = chosen.length ? chosen : books;
  const check = paired
    ? interBookBalance(books.flatMap((book) => book.lines))
    : null;
  const options = [
    { id: "all", label: t(`${K}.both`, "Cả hai sổ") },
    ...books.map((book) => ({
      id: book.id,
      label: journalBookLabel(t, book.invoiceFlag),
    })),
  ];

  return (
    <DrawerSection
      title={t(`${K}.title`, "Sơ đồ chữ T")}
      collapsible={false}
      className="mb-0"
      headerClassName="flex-wrap gap-y-1"
      titleExtra={
        paired && (
          <div
            role="group"
            aria-label={t(`${K}.viewLabel`, "Chọn sổ để xem")}
            className="flex gap-1 normal-case tracking-normal"
          >
            {options.map((option) => (
              <V2Button
                key={option.id}
                size="xs"
                variant={
                  (chosen.length ? view : "all") === option.id
                    ? "secondary"
                    : "ghost"
                }
                aria-pressed={(chosen.length ? view : "all") === option.id}
                onClick={() => setView(option.id)}
              >
                {option.label}
              </V2Button>
            ))}
          </div>
        )
      }
    >
      <div className={cn("grid gap-3", shown.length > 1 && "lg:grid-cols-2")}>
        {shown.map((book) => (
          <JournalTBook
            key={book.id}
            book={book}
            current={book.id === current.id}
            showHeader={paired}
            activeAccountId={activeAccountId}
            onPickAccount={book.id === current.id ? onPickAccount : undefined}
            onOpen={onOpenEntry}
            t={t}
          />
        ))}
      </div>
      {check && (
        <V2Text
          variant="body-sm"
          data-testid="journal-inter-book-check"
          className={cn(
            "mt-2 block tabular-nums",
            check.difference !== 0 && "font-medium text-destructive",
          )}
        >
          {t(`${K}.interBook`, "Tài khoản {{code}} qua hai sổ").replace(
            "{{code}}",
            INTER_BOOK_ACCOUNT,
          )}
          : {t(`${K}.debit`, "Nợ")} {formatNumber(check.debit)},{" "}
          {t(`${K}.credit`, "Có")} {formatNumber(check.credit)},{" "}
          {t(`${K}.remaining`, "còn")} {formatNumber(check.difference)}
          {check.difference !== 0 &&
            `. ${t(`${K}.interBookOff`, "Hai sổ chưa bù nhau")}`}
        </V2Text>
      )}
    </DrawerSection>
  );
}
