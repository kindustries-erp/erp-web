# Thanh mục lục phiếu thu chi garage: kiểu dòng chữ + trạng thái từng nhóm

Track: T1 (V2) | Branch: `erp-master` (`erp-web`) | Plane: Story KINDU-3200 (module `garage-cashflow-v2`), tiếp KINDU-3186.

## Yêu cầu
1. Thanh "Mục lục phiếu" không giống tab; đẹp, gây ấn tượng (anh chọn kiểu "Dòng chữ").
2. Ô Đối tượng và Nội dung chuyển khoản cao bằng các ô khác.
3. Thanh thể hiện đang ở đâu, nhóm nào chưa có thông tin, nhóm nào lỗi.

## Thiết kế đã chốt
- Shared `V2SectionNav`: tiêu đề in hoa, vòng số 01–05 + nhãn, gạch gradient trượt dưới mục đang xem, vạch tiến độ cuộn 2px, mobile mờ mép và kéo mục đang xem vào giữa, tắt hiệu ứng khi reduced-motion.
- 4 trạng thái `V2SectionStatus`: empty (số nét đứt), partial (nửa amber), complete (✓ emerald), error ("!" rose, nảy + nhấp nháy viền). Tooltip + chữ ẩn có `hint`.
- Luật trạng thái ở core `garageVoucherSectionStates`; module ghép QR và số tệp (`useGarageCashflowSectionNav`).
- `V2AutocompleteInput` có prop `size`; Đối tượng và 3 ô QR dùng `size="sm"` (32px).

## Tasks
- 4.1.1 Unit + lint + type + full vitest: PASS (951 file, 4489 test).
- 4.1.2 E2E `e2e:garage-cashflow-v2` 31/31 PASS (H9, H10, H11 mới), `e2e:garage-cashflow-splits` 8/8 PASS.
- 4.2.1 Knowledge sync: `standardize-drawer/references/v2-drawer.md`, SKILL `cashflow-vouchers-garage`, `erp-e2e-playwright`, `/sync-agents`. AFFiNE chưa có note drawer.

## Acceptance
- Thanh không có role `tab`, đúng một mục `aria-current="location"`.
- Mục đổi trạng thái theo dữ liệu đang nhập; lỗi lưu chuyển mục sang error và cuộn tới nhóm lỗi đầu.
- Mọi ô một dòng trong form cao 32px.
