import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { cn } from "@/v2/shared/utils/cn";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type { JournalStatus } from "../../../domain/journalEntry";
import {
  buildTSides,
  type JournalTLine,
} from "../../../domain/journalTDiagram";
import { JournalStatusBadge } from "../journal-entry-table";
import { JournalTSide } from "./JournalTSide";

/** Một bút toán để vẽ thành một chữ T */
export interface JournalTBookData {
  id: string;
  status: JournalStatus;
  invoiceFlag: number | null | undefined;
  lines: JournalTLine[];
}

interface JournalTBookProps {
  book: JournalTBookData;
  /** Bút toán đang mở trong drawer */
  current: boolean;
  /** Có hai sổ thì mới cần tên sổ và trạng thái riêng */
  showHeader: boolean;
  activeAccountId?: string | null;
  onPickAccount?: (accountId: string) => void;
  onOpen?: (id: string) => void;
  t: (key: string, fallback?: string) => string;
}

const K = "v2.journalEntries.tDiagram";

const bookTitle = (
  t: JournalTBookProps["t"],
  flag: number | null | undefined,
) =>
  flag === 1
    ? t(`${K}.bookInvoice`, "Sổ có hóa đơn")
    : flag === 0
      ? t(`${K}.bookNoInvoice`, "Sổ không hóa đơn")
      : t("v2.journalEntries.books.unknown", "Chưa rõ sổ");

/** Chữ T của một bút toán: tài khoản ghi Nợ bên trái, ghi Có bên phải, tổng ở dưới */
export function JournalTBook({
  book,
  current,
  showHeader,
  activeAccountId,
  onPickAccount,
  onOpen,
  t,
}: JournalTBookProps) {
  const sides = buildTSides(book.lines);
  const cells = [
    {
      key: "debit",
      label: t(`${K}.debit`, "Nợ"),
      accounts: sides.debit,
      total: sides.totalDebit,
      left: true,
    },
    {
      key: "credit",
      label: t(`${K}.credit`, "Có"),
      accounts: sides.credit,
      total: sides.totalCredit,
      left: false,
    },
  ];
  const stem = (left: boolean) => left && "border-r-2 border-r-foreground/70";
  return (
    <div
      role="group"
      aria-label={bookTitle(t, book.invoiceFlag)}
      data-testid="journal-t-book"
      className={cn(
        "flex min-w-0 flex-col rounded-lg border p-2.5",
        showHeader && current ? "border-primary bg-primary/5" : "border-border",
      )}
    >
      {showHeader && (
        <div className="mb-2 flex min-h-7 flex-wrap items-center gap-2">
          <V2Text variant="body-sm" weight="semibold">
            {bookTitle(t, book.invoiceFlag)}
          </V2Text>
          <JournalStatusBadge status={book.status} t={t} />
          <div className="ml-auto">
            {current ? (
              <V2Text variant="helper" color="muted">
                {t(`${K}.current`, "Đang mở")}
              </V2Text>
            ) : (
              onOpen && (
                <V2Button
                  variant="link"
                  size="xs"
                  onClick={() => onOpen(book.id)}
                >
                  {t(`${K}.open`, "Mở bút toán này")}
                </V2Button>
              )
            )}
          </div>
        </div>
      )}
      <div className="grid flex-1 grid-cols-2 grid-rows-[auto_1fr_auto]">
        {cells.map((cell) => (
          <div
            key={cell.key}
            className={cn(
              "border-b-2 border-b-foreground/70 px-1.5 pb-1 sm:px-2.5",
              stem(cell.left),
              !cell.left && "text-right",
            )}
          >
            <V2Text variant="body-sm" weight="bold">
              {cell.label}
            </V2Text>
          </div>
        ))}
        {cells.map((cell) => (
          <div
            key={cell.key}
            data-testid={`journal-t-${cell.key}`}
            className={cn("min-w-0 space-y-1 p-1", stem(cell.left))}
          >
            <JournalTSide
              accounts={cell.accounts}
              activeAccountId={activeAccountId}
              onPick={onPickAccount}
            />
          </div>
        ))}
        {cells.map((cell) => (
          <div
            key={cell.key}
            className={cn(
              "flex flex-wrap items-baseline justify-between gap-x-2 border-t border-t-border px-2.5 pt-1",
              stem(cell.left),
            )}
          >
            <V2Text variant="body-sm" weight="semibold">
              {t(`${K}.total`, "Tổng")}
            </V2Text>
            <V2Text
              variant="body-sm"
              weight="bold"
              className="ml-auto tabular-nums"
            >
              {formatNumber(cell.total)}
            </V2Text>
          </div>
        ))}
      </div>
      <V2Text
        variant="helper"
        weight="semibold"
        className={cn(
          "mt-2 block text-center tabular-nums",
          sides.difference === 0 ? "text-success" : "text-destructive",
        )}
      >
        {sides.difference === 0
          ? t(`${K}.balanced`, "Đã cân")
          : `${t(`${K}.off`, "Lệch")} ${formatNumber(Math.abs(sides.difference))}`}
      </V2Text>
    </div>
  );
}
