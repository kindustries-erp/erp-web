import { EmployeeLink } from "@/v2/core/employees";
import { V2NumberInput, V2Text } from "@/v2/shared/components/atoms";
import { V2TableSelectCheckbox } from "@/v2/shared/components/molecules/v2-table-select-checkbox";
import {
  V2DrawerLinesTable,
  type V2DrawerLinesColumn,
} from "@/v2/shared/components/organisms/v2-drawer-lines-table";
import { payMoney } from "../../../domain/payroll.rules";
import {
  addToDraft,
  draftTotal,
  removeFromDraft,
  type MatchDraft,
} from "../../../domain/settlement.rules";
import type { PaymentLine } from "../../../domain/settlement.types";
import { usePayrollText } from "../../../hooks/usePayrollText";
import { useViewport } from "@/v2/shared/hooks/useViewport";

const MAX_HEIGHT = "28rem";

export interface PaymentReceiverTableProps {
  /** Những người còn thiếu lương. */
  lines: PaymentLine[];
  /** Số tiền phiếu chi chưa khớp. */
  left: number;
  value: MatchDraft;
  onChange: (value: MatchDraft) => void;
}

/** Tích người nhận và sửa số tiền của từng người. */
export function PaymentReceiverTable({
  lines,
  left,
  value,
  onChange,
}: PaymentReceiverTableProps) {
  const p = usePayrollText();
  // Điện thoại hẹp: số còn thiếu nằm dưới tên để ô nhập tiền không bị khuất
  const { isMobile } = useViewport();
  const picked = (line: PaymentLine) => line.lineId in value;
  const everyone = lines.length > 0 && lines.every(picked);
  const toggle = (line: PaymentLine) =>
    onChange(
      picked(line)
        ? removeFromDraft(value, line.lineId)
        : addToDraft(value, line, left),
    );
  const toggleAll = () =>
    onChange(
      everyone
        ? {}
        : lines
            .filter((line) => !picked(line))
            .reduce((next, line) => addToDraft(next, line, left), value),
    );
  const columns: V2DrawerLinesColumn[] = [
    {
      id: "pick",
      width: 44,
      header: (
        <V2TableSelectCheckbox
          aria-label={p("pay.pickAll")}
          checked={everyone}
          onCheckedChange={toggleAll}
        />
      ),
    },
    {
      id: "name",
      header: p("fields.employee"),
      grow: true,
      minWidth: isMobile ? 100 : 130,
      wrap: true,
    },
    ...(isMobile
      ? []
      : [
          {
            id: "remaining",
            header: p("pay.remaining"),
            width: 110,
            align: "right" as const,
          },
        ]),
    {
      id: "amount",
      header: p("pay.matchAmount"),
      width: 140,
      align: "right",
    },
  ];
  const renderCell = (column: V2DrawerLinesColumn, row: PaymentLine) => {
    switch (column.id) {
      case "pick":
        return (
          <V2TableSelectCheckbox
            aria-label={row.fullName}
            checked={picked(row)}
            onCheckedChange={() => toggle(row)}
          />
        );
      case "name": {
        const name = (
          <EmployeeLink employeeId={row.employeeId} text={row.fullName} />
        );
        return isMobile ? (
          <>
            {name}
            <V2Text as="span" variant="caption" color="muted" className="block">
              {p("pay.remaining")}: {payMoney(row.remaining)}
            </V2Text>
          </>
        ) : (
          name
        );
      }
      case "remaining":
        return payMoney(row.remaining);
      default:
        return picked(row) ? (
          <V2NumberInput
            className="text-right"
            aria-label={p("pay.amountOf", { name: row.fullName })}
            min={0}
            value={value[row.lineId]}
            onValueChange={(amount) =>
              onChange({ ...value, [row.lineId]: amount })
            }
          />
        ) : (
          "—"
        );
    }
  };
  return (
    <V2DrawerLinesTable<PaymentLine>
      ariaLabel={p("pay.receivers")}
      maxHeight={MAX_HEIGHT}
      columns={columns}
      rows={lines}
      getRowKey={(row) => row.lineId}
      emptyLabel={p("pay.allPaid")}
      footerLabel={p("pay.picked")}
      footerCells={{ amount: payMoney(draftTotal(value)) }}
      renderCell={renderCell}
    />
  );
}
