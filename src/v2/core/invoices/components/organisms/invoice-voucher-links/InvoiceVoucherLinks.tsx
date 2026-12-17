import * as React from "react";
import { Unlink } from "lucide-react";
import { V2Button, V2Text } from "@/v2/shared/components";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { V2SearchInput } from "@/v2/shared/components/molecules/v2-search-input";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../locales/invoices.locale";
import { InvoiceVoucherLinkRow } from "./InvoiceVoucherLinkRow";
import type {
  InvoiceVoucherLinkItem,
  InvoiceVoucherLinksProps,
} from "./InvoiceVoucherLinks.type";

/** Dòng tiền liên kết tra cứu với hóa đơn: đã gắn, tìm và gợi ý. Không trừ công nợ. */
export const InvoiceVoucherLinks: React.FC<InvoiceVoucherLinksProps> = ({
  linked,
  suggestions,
  loading,
  canLink,
  busy,
  search,
  onSearchChange,
  onLink,
  onUnlink,
}) => {
  const { t } = useV2Translation();
  const [target, setTarget] = React.useState<InvoiceVoucherLinkItem | null>(
    null,
  );
  const k = (key: string, v?: Record<string, unknown>) =>
    t(`v2.invoices.voucherLinks.${key}`, v);
  const open = suggestions.filter(
    (s) => !linked.some((l) => l.voucherId === s.voucherId),
  );

  return (
    <div className="flex flex-col gap-3">
      {!linked.length ? (
        <V2Text as="p" color="muted">
          {k("empty")}
        </V2Text>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {linked.map((item) => (
            <InvoiceVoucherLinkRow
              key={item.voucherId}
              item={item}
              action={
                item.canUnlink && (
                  <V2Button
                    variant="ghost"
                    size="sm"
                    className="min-h-11 min-w-11 shrink-0 sm:min-h-0 sm:min-w-0"
                    disabled={busy}
                    aria-label={`${k("unlink")} ${item.code}`}
                    onClick={() => setTarget(item)}
                  >
                    <Unlink className="h-4 w-4" />
                  </V2Button>
                )
              }
            />
          ))}
        </ul>
      )}
      {canLink && (
        <div className="flex flex-col gap-2">
          <V2SearchInput
            className="sm:w-full sm:focus-within:w-full lg:w-full"
            inputClassName="h-11 text-[16px] sm:h-9 sm:text-sm"
            value={search}
            placeholder={k("search")}
            onChange={onSearchChange}
          />
          <V2Text as="p" color="muted" className="text-xs sm:hidden">
            {k("searchFields", { fields: k("search") })}
          </V2Text>
          {loading || !open.length ? (
            <V2Text as="p" color="muted">
              {k(loading ? "loading" : "noCandidates")}
            </V2Text>
          ) : (
            <ul className="flex max-h-72 flex-col divide-y divide-border overflow-y-auto">
              {open.map((item) => (
                <InvoiceVoucherLinkRow
                  key={item.voucherId}
                  item={item}
                  action={
                    <V2Button
                      variant="outline"
                      size="sm"
                      className="min-h-11 shrink-0 sm:min-h-0"
                      disabled={busy}
                      aria-label={`${k("link")} ${item.code}`}
                      onClick={() => onLink(item.voucherId)}
                    >
                      {k("link")}
                    </V2Button>
                  }
                />
              ))}
            </ul>
          )}
        </div>
      )}
      <V2ConfirmModal
        open={!!target}
        onOpenChange={(value) => !value && setTarget(null)}
        title={k("unlinkTitle")}
        message={k("unlinkMessage", { code: target?.code ?? "" })}
        confirmLabel={k("unlinkConfirm")}
        cancelLabel={k("cancel")}
        variant="danger"
        className="z-[700]"
        overlayClassName="z-[699]"
        onConfirm={() => {
          if (target) onUnlink(target.voucherId);
          setTarget(null);
        }}
        onCancel={() => setTarget(null)}
      />
    </div>
  );
};
InvoiceVoucherLinks.displayName = "InvoiceVoucherLinks";
