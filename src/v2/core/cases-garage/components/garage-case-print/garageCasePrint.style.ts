/**
 * Khung app khóa html, body cao bằng màn hình và ẩn phần tràn; thư viện in chép cả CSS đó sang tài liệu in.
 * Mẫu in nào cũng phải ghép đoạn này, không thì phiếu dài mất hết phần sau trang đầu.
 */
export const PRINT_FLOW_CSS =
  "@media print { html, body { height: auto !important; overflow: visible !important; } }";
/** Lớp Tailwind dùng chung cho hai bản in A4: viền đen, chữ nhỏ cố định, nền trắng. */
export const PRINT_PAGE_CSS = `@page { size: A4 portrait; margin: 8mm 9mm; } ${PRINT_FLOW_CSS}`;
export const PRINT_CELL = "border border-black px-1 py-[1px] leading-[1.3]";
export const PRINT_NUM = `${PRINT_CELL} text-right whitespace-nowrap`;
export const PRINT_HEAD = `${PRINT_CELL} bg-neutral-200 text-center font-bold`;
export const PRINT_GROUP = `${PRINT_CELL} bg-neutral-100 font-bold`;
export const PRINT_SHEET = "bg-white text-black text-[10px] leading-[1.35]";
