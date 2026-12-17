import type { CashflowPartnerSuggestion } from "../../../domain/types/cashflowVoucher.types";

/** Ô nhập đối tượng thu chi có gợi ý từ danh bạ; gõ tên mới vẫn giữ như ô nhập thường. */
export interface CashflowPartnerAutocompleteProps {
  value: string;
  onChange: (name: string) => void;
  /** Gợi ý do module tìm trên server theo chữ đang gõ. */
  partners: CashflowPartnerSuggestion[];
  onSelect: (partner: CashflowPartnerSuggestion) => void;
  onSearchChange?: (query: string) => void;
  loading?: boolean;
  disabled?: boolean;
  invalid?: boolean;
}
