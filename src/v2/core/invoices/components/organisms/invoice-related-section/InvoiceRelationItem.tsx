import * as React from "react";
import { Link2, Unlink } from "lucide-react";
import { V2Button, V2ConfirmModal } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  InvoiceRelation,
  InvoiceRow,
} from "../../../domain/invoice.types";
import { formatSignedAmount } from "../../../domain/rules/invoiceDebt.rule";
import { InvoiceRelationLine } from "../../molecules/invoice-relation-line";
import { InvoiceUnmatchModal } from "../../molecules/invoice-unmatch-modal";
import type { InvoiceMatchActions } from "./InvoiceRelatedSection.type";
import { quickMatchOf } from "./invoiceRelatedSection.rule";

const K = "v2.invoices.relation";

interface InvoiceRelationItemProps {
  invoice: InvoiceRow;
  relation: InvoiceRelation;
  onOpenInvoice?: (id: string) => void;
  matching?: InvoiceMatchActions;
}

/** Một hóa đơn liên quan, kèm nút ghép (hỏi xác nhận) hoặc bỏ ghép (bắt buộc lý do). */
export const InvoiceRelationItem: React.FC<InvoiceRelationItemProps> = ({
  invoice,
  relation,
  onOpenInvoice,
  matching,
}) => {
  const { t } = useV2Translation();
  const [open, setOpen] = React.useState(false);
  const { matchId } = relation;
  const quick = quickMatchOf(invoice, relation);
  const close = () => setOpen(false);
  const adjustingNo =
    relation.role === "ADJUSTS" ? invoice.invoiceNo : relation.invoiceNo;

  return (
    <div className="flex min-h-7 items-center justify-between gap-2">
      <InvoiceRelationLine relation={relation} onOpen={onOpenInvoice} />
      {matching && (matchId || quick) && (
        <V2Button
          type="button"
          variant="ghost"
          size="xs"
          className="min-h-11 shrink-0 sm:min-h-0"
          disabled={matching.busy}
          onClick={() => setOpen(true)}
        >
          {matchId ? (
            <Unlink className="h-3.5 w-3.5" aria-hidden />
          ) : (
            <Link2 className="h-3.5 w-3.5" aria-hidden />
          )}
          {matchId ? t(`${K}.unmatch`, "Bỏ ghép") : t(`${K}.matchThis`, "Ghép")}
        </V2Button>
      )}
      {open && matching && matchId && (
        <InvoiceUnmatchModal
          invoiceNo={adjustingNo}
          busy={matching.busy}
          onCancel={close}
          onConfirm={(reason) => {
            matching.onUnmatch(matchId, reason);
            close();
          }}
        />
      )}
      {matching && quick && !matchId && (
        <V2ConfirmModal
          open={open}
          onOpenChange={(next) => !next && close()}
          title={t(`${K}.matchConfirmTitle`, "Ghép HĐ điều chỉnh?")}
          message={t(`${K}.matchConfirm`, {
            from: quick.adjustingNo,
            to: quick.originalNo,
            amount: `${formatSignedAmount(quick.amount)} ₫`,
          })}
          confirmLabel={t(`${K}.matchThis`, "Ghép")}
          cancelLabel={t("v2.invoices.actions.cancel", "Hủy")}
          className="z-[700]"
          overlayClassName="z-[699]"
          onConfirm={() => {
            matching.onMatch(quick.pair);
            close();
          }}
          onCancel={close}
        />
      )}
    </div>
  );
};
InvoiceRelationItem.displayName = "InvoiceRelationItem";
