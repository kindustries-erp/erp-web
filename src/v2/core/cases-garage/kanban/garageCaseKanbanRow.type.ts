/** Một phiếu đưa vào thẻ Kanban (tên field theo dữ liệu phiếu KGara). */
export interface GarageCaseDetailRow {
  rowKey: string;
  id: string;
  soChungTu: string;
  ngayHoanThanh?: string;
  bienSoXe: string;
  soKhung?: string | null;
  hangXeCode?: string | null;
  hangXeName?: string | null;
  dongXeCode?: string | null;
  dongXeName?: string | null;
  namSanXuat?: number | null;
  khachHangName: string;
  khachHangCode?: string | null;
  /** Tên khách in trên phiếu KGara (có thể khác tên danh mục). */
  tenKhachHang?: string | null;
  payerType: "KH" | "BH";
  partnerType: "insurance" | "enterprise" | "individual";
  debtorName: string;
  invoiceNo?: string;
  /** Đã xuất hóa đơn nhưng API không trả số hóa đơn. */
  hasInvoice?: boolean;
  vatWarning?: boolean;
  billed: number;
  paid: number;
  remaining: number;
  cost: number;
  paidCost: number;
  remainingCost: number;
  revenue?: number;
  profit?: number;
  classification?: string;
  tinhTrangDichVu?: number;
  serviceStatus?: string;
  /** Khóa xe, dùng để gom theo xe. */
  vehicleKey?: string;
  /** Hàng gom theo xe: số lệnh của xe trong bộ lọc hiện tại. */
  caseCount?: number;
  /** Hàng gom theo xe: các lệnh, mới nhất trước. */
  childCases?: GarageCaseDetailRow[];
}
