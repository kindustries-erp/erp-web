# Bảng phiếu garage: sắp lại cột, ô phải thu chỉ hiện tổng, lọc tình trạng thu/chi (KINDU-5811)

Track: T2, `erp-api` (special filter) + `erp-web` (bảng V2, cases-garage), branch `erp-master`. Nối tiếp KINDU-5798 (chưa commit). Plane: Story KINDU-5811, module `garage-kgara-sync`, `relates_to` KINDU-5798.

## Yêu cầu và lựa chọn đã chốt

1. Tổng quan: Hãng xe, Tên in trên phiếu ngay trước Cảnh báo. HQKD dời Hãng xe theo Tổng quan.
2. Đối soát: Ngày kết thúc, Hãng xe cùng vị trí như Tổng quan; Phải thu KH, BH, Tổng phải thu chỉ hiện số tổng (bấm vẫn mở popup phiếu thu); Còn phải thu tách 2 dòng KH/BH khi có phần BH.
3. Tổng phải thu có dropdown "Tình trạng thu" (Chưa thu / Thu 1 phần / Đã thu hết / Thu dư), Tổng phải trả có "Tình trạng chi" tương tự. Lọc mọi phiếu, so đã thu (đã trả) với tổng.

## Task Breakdown

| Task | Plane | Nội dung | Verify |
|---|---|---|---|
| 2.1.1 | KINDU-5812 | API `paymentStatusSql`, khóa `receivableStatus` / `payableStatus` trong `applyCaseSpecialFilters` | jest case-query.special |
| 2.1.2 | KINDU-5813 | `CASE_SUMMARY_KEYS` thêm `customerReceivableAmount`, `insurerReceivableAmount` | jest cases-garage table-query |
| 3.1.1 | KINDU-5814 | Bảng V2 `linkedSelect` (popover, chip, xóa lọc cột) | vitest v2-standard-table, v2-column-header-filter |
| 3.2.1 | KINDU-5815 | `V2PaymentProgressCell totalOnly`, đổi khóa cột Phải thu KH/BH | vitest cases-garage |
| 3.2.2 | KINDU-5816 | `GarageCaseOutstandingCell` (KH/BH) | vitest |
| 3.2.3 | KINDU-5817 | `garageCasePaymentStatus.options.ts`, gắn `linkedSelect`, locale VI/EN | vitest |
| 3.3.1 | KINDU-5818 | Sắp lại 3 view, schema key `customerReceivableAmount` | vitest garageCaseViews, tsc |
| 4.1.1 | KINDU-5819 | Smoke `garage-case-amount-columns.smoke.mjs` nhóm thu/chi | ALL PASS (erp_demo) |
| 4.1.2 | KINDU-5820 | E2E `garage-cases-oj-tab` thứ tự cột 3 view, lọc Thu 1 phần | ALL PASS |
| 4.1.3 | KINDU-5821 | Skill garage-cases, cases-garage, standardize-table, erp-e2e-*; AFFiNE f9Lz1ALMQm | đã ghi |
| 4.1.4 | KINDU-5822 | Cổng cuối eslint, prettier, type:check, test | PASS |

## Rủi ro

- View tùy chỉnh đã lưu có cột Phải thu KH/BH cũ (`*OutstandingAmount`) mất hai cột đó; cấu hình cột của view mặc định reset một lần (giữ độ rộng).
- Bảng ở `mode="client"` không lọc theo khóa phụ `linkedSelect`.
- Rollback: revert commit erp-api và erp-web, không có migration.
