import { V2Stack } from "@/v2/shared/components";
import type { GarageCaseListItem } from "../../../cases";
import { GarageCaseAmountText } from "../garage-case-amount-text";

export interface GarageCaseVatCellProps {
  item: Pick<GarageCaseListItem, "vatAmount">;
}

/** Tiền thuế GTGT của phiếu dịch vụ. */
export function GarageCaseVatCell({ item }: GarageCaseVatCellProps) {
  return (
    <V2Stack className="w-full flex-row items-center justify-end">
      <GarageCaseAmountText value={item.vatAmount} hideZero />
    </V2Stack>
  );
}
