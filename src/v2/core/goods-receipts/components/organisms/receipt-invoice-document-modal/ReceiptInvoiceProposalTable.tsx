import {
  V2Badge,
  V2Combobox,
  V2DrawerLinesTable,
  V2NumberInput,
  type V2DrawerLinesColumn,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  PRICE_DIFF_WARNING,
  formatPriceDiff,
} from "../../../domain/receiptInvoice";
import {
  chooseInvoiceLine,
  invoiceLinesFor,
  proposalPriceDiff,
  type ProposalChoice,
  type ProposalChoices,
  type ReceiptInvoiceProposal,
  type ReceiptProposalLine,
} from "../../../domain/receiptInvoiceDocument";

const P = "v2.receiptInvoices";
const num = (value: number) => Number(value ?? 0).toLocaleString("vi-VN");

export interface ReceiptInvoiceProposalTableProps {
  proposal?: ReceiptInvoiceProposal;
  choices: ProposalChoices;
  onChoose: (receiptLineId: string, choice: ProposalChoice) => void;
  emptyLabel: string;
}

/** Bước 2: từng món của phiếu với dòng hóa đơn đã xếp sẵn, đổi được dòng và số lượng */
export function ReceiptInvoiceProposalTable({
  proposal,
  choices,
  onChoose,
  emptyLabel,
}: ReceiptInvoiceProposalTableProps) {
  const { t } = useV2Translation();
  const none = t(`${P}.document.notOnInvoice`, "Không có trên hóa đơn");
  const columns: V2DrawerLinesColumn[] = [
    {
      id: "item",
      header: t(`${P}.document.receiptItem`, "Món trên phiếu"),
      grow: true,
      minWidth: 170,
      wrap: true,
    },
    {
      id: "openQty",
      header: t(`${P}.columns.waiting`, "Chưa có hóa đơn"),
      width: 112,
      align: "right",
    },
    {
      id: "invoiceLine",
      header: t(`${P}.document.invoiceLine`, "Dòng trên hóa đơn"),
      grow: true,
      minWidth: 230,
    },
    {
      id: "qty",
      header: t(`${P}.columns.qty`, "Số khớp"),
      width: 104,
      align: "right",
    },
    {
      id: "priceDiff",
      header: t(`${P}.columns.priceDiff`, "Lệch giá"),
      width: 80,
      align: "right",
    },
  ];

  const renderCell = (
    column: V2DrawerLinesColumn,
    line: ReceiptProposalLine,
  ) => {
    const invoiceLines = proposal?.invoiceLines ?? [];
    const choice = choices[line.receiptLineId];
    const chosen = invoiceLines.find(
      (row) => row.invoiceItemId === choice?.invoiceItemId,
    );
    switch (column.id) {
      case "item":
        return `${line.itemCode} · ${line.itemName}`;
      case "openQty":
        return `${num(line.openQty)} ${line.unit ?? ""}`.trim();
      case "invoiceLine":
        return (
          <V2Combobox
            aria-label={`${t(`${P}.document.invoiceLine`, "Dòng trên hóa đơn")} ${line.itemCode}`}
            value={choice?.invoiceItemId ?? null}
            placeholder={none}
            emptyLabel={t(`${P}.document.noInvoiceLine`)}
            clearable
            options={invoiceLinesFor(line, invoiceLines).map((row) => ({
              value: row.invoiceItemId,
              label: row.name || row.itemCode || "—",
              description: `${num(row.openQty)} ${row.unit ?? ""} × ${num(row.unitPrice)}`,
            }))}
            onValueChange={(value) =>
              onChoose(
                line.receiptLineId,
                chooseInvoiceLine(
                  line,
                  invoiceLines.find((row) => row.invoiceItemId === value),
                  choices,
                ),
              )
            }
          />
        );
      case "qty":
        return chosen ? (
          <V2NumberInput
            sizeVariant="xs"
            min={0}
            decimals={3}
            showCalculator={false}
            aria-label={`${t(`${P}.columns.qty`, "Số khớp")} ${line.itemCode}`}
            value={choice.qty}
            onValueChange={(value) =>
              onChoose(line.receiptLineId, { ...choice, qty: value ?? 0 })
            }
            className="ml-auto w-24 text-right tabular-nums"
          />
        ) : (
          "—"
        );
      default: {
        const diff = proposalPriceDiff(line, chosen);
        if (diff === null) return "—";
        const over = Math.abs(diff) > PRICE_DIFF_WARNING;
        return (
          <V2Badge variant={over ? "warning" : "secondary"} size="sm">
            {formatPriceDiff(diff)}
          </V2Badge>
        );
      }
    }
  };

  return (
    <V2DrawerLinesTable<ReceiptProposalLine>
      ariaLabel={t(`${P}.document.receiptItem`, "Món trên phiếu")}
      columns={columns}
      rows={proposal?.lines ?? []}
      getRowKey={(line) => line.receiptLineId}
      renderCell={renderCell}
      emptyLabel={emptyLabel}
      maxHeight="50vh"
    />
  );
}
