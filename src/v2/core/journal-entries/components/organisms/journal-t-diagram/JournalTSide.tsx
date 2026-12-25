import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { cn } from "@/v2/shared/utils/cn";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type { JournalTAccount } from "../../../domain/journalTDiagram";

interface JournalTSideProps {
  accounts: JournalTAccount[];
  activeAccountId?: string | null;
  /** Không truyền thì tài khoản chỉ để xem */
  onPick?: (accountId: string) => void;
}

/** Danh sách tài khoản ở một bên của chữ T */
export function JournalTSide({
  accounts,
  activeAccountId,
  onPick,
}: JournalTSideProps) {
  return accounts.map((account) => {
    const active = Boolean(onPick) && activeAccountId === account.accountId;
    const content = (
      <>
        <span className="flex w-full flex-wrap items-baseline justify-between gap-x-2">
          <V2Text variant="body-sm" weight="semibold" className="font-mono">
            {account.code ?? "—"}
          </V2Text>
          <V2Text
            variant="body-sm"
            weight="semibold"
            className="ml-auto tabular-nums"
          >
            {formatNumber(account.amount)}
          </V2Text>
        </span>
        {account.name && (
          <V2Text
            variant="helper"
            color="muted"
            className="block w-full whitespace-normal text-left"
          >
            {account.name}
          </V2Text>
        )}
      </>
    );
    const box =
      "flex w-full flex-col items-stretch gap-0 rounded-md px-1.5 py-1";
    return onPick ? (
      <V2Button
        key={account.accountId}
        type="button"
        variant="ghost"
        aria-pressed={active}
        onClick={() => onPick(account.accountId)}
        className={cn(
          "h-auto",
          box,
          active && "bg-primary/10 ring-1 ring-primary",
        )}
      >
        {content}
      </V2Button>
    ) : (
      <div key={account.accountId} className={box}>
        {content}
      </div>
    );
  });
}
