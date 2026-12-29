/**
 * Khung app khóa html, body cao bằng màn hình và ẩn phần tràn; thư viện in chép cả CSS đó sang tài liệu in.
 * Mẫu in nào cũng phải ghép đoạn này, không thì phiếu dài mất hết phần sau trang đầu.
 */
export const PRINT_FLOW_CSS =
  "@media print { html, body { height: auto !important; overflow: visible !important; } }";
