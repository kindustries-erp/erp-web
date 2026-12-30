import type {
  CaseLinePayer,
  CaseLineType,
} from "../../../organisms/case-line-payment-drawer";

export interface PaymentDrawerTarget {
  lineId?: string;
  lineCode?: string;
  lineName?: string;
  lineAmount?: number;
  lineType: CaseLineType;
  payer: CaseLinePayer;
  direction?: "REVENUE" | "COST";
}

export interface QuoteFinancialsTabContentProps {
  caseId: string;
  caseCode?: string;
  caseData: any;
  grossProfit?: any;
  className?: string;
  editMode?: boolean;
  activeSettlements?: any[];
  activeLinkedInvoices?: any[];
  onPaymentSaved?: () => void;
  onAddSettlement?: (items: any[]) => void;
  onRemoveSettlement?: (id: string) => void;
  onAddInvoice?: (payload: any) => void;
  onRemoveInvoice?: (id: string) => void;
  /** Mở drawer sao kê, hóa đơn khi bấm mã trên dòng đối soát. */
  onOpenStatement?: (transactionId: string) => void;
  onOpenInvoice?: (invoiceId: string) => void;
}
