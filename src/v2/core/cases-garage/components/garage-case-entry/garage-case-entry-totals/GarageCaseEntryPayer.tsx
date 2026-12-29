import type * as React from "react";
import { V2Stack, V2Text } from "@/v2/shared/components";
import { formatQuoteNumber } from "../../garage-case-quote";
import { GarageCaseEntryTotalsRow } from "./GarageCaseEntryTotalsRow";

export interface GarageCaseEntryPayerItem {
  label: string;
  hint?: string;
  value: React.ReactNode;
  /** Dòng cộng dồn các khoản phía trên: không đánh số, ghi công thức cạnh nhãn. */
  subtotal?: boolean;
}

export interface GarageCaseEntryPayerProps {
  title: string;
  items: readonly GarageCaseEntryPayerItem[];
  totalLabel: string;
  totalHint?: string;
  total: number;
  "data-testid"?: string;
}

const formula = (count: number) =>
  Array.from({ length: count }, (_, i) => `(${i + 1})`).join(" + ");

/** Khung của một bên trả: từng khoản có số thứ tự, dòng tổng ghi công thức theo các số đó. */
export function GarageCaseEntryPayer({
  title,
  items,
  totalLabel,
  totalHint,
  total,
  "data-testid": testId,
}: GarageCaseEntryPayerProps) {
  const numberedUntil = (index: number) =>
    items.slice(0, index + 1).filter((item) => !item.subtotal).length;

  return (
    <V2Stack
      as="section"
      aria-label={title}
      className="mt-2.5 rounded-lg border border-border px-2.5 py-2"
      data-testid={testId}
    >
      <V2Text variant="body-sm" weight="semibold" className="mb-0.5">
        {title}
      </V2Text>
      {items.map(({ label, hint, value, subtotal }, index) => {
        const count = numberedUntil(index);
        return (
          <GarageCaseEntryTotalsRow
            key={label}
            label={label}
            hint={hint}
            note={subtotal ? `= ${formula(count)}` : `(${count})`}
            value={value}
          />
        );
      })}
      <GarageCaseEntryTotalsRow
        strong
        label={totalLabel}
        hint={totalHint}
        note={formula(numberedUntil(items.length - 1))}
        value={formatQuoteNumber(total)}
      />
    </V2Stack>
  );
}
