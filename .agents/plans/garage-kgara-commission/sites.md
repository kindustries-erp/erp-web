# Rà soát điểm đọc chi phí, lãi, phải chi, phần KH/BH và hoa hồng (task 2.0.1, KINDU-2471)

Ngày rà: 2026-11-30; cập nhật theo plan bản 2 cùng ngày (nội dung chi 6.1/6.2/6.3). Phạm vi: `erp-api`, `erp-web` nhánh `erp-master`. Chỉ đọc code.

Ký hiệu: **Sửa** = phải đổi (ghi task) · **Giữ** = không đổi · **Tự đúng** = chỉ hiển thị số API, API đúng thì đúng ·

Đường dẫn API tính từ `erp-api/src/`; web tính từ `erp-web/src/`.

## 1. API V1 (`kgara-api-core/`)

| File | Đang đọc | Phân loại |
|---|---|---|
| `services/kgara-case-list-query.service.ts` | chi phí, lãi, margin, đã chi (settlement PAYMENT), phần KH/BH riêng, tổng SQL và tổng JS, cộng dồn | Sửa 2.2.1, 2.2.7, 2.3.1. Dòng tìm kiếm theo `chiPhi` giữ nguyên |
| `helpers/kgara-case-filter.helper.ts` | SQL cột chiPhi, loiNhuan, margin, phải thu BH/KH, phải trả; lọc `costProgress` | Sửa 2.2.1, 2.3.1 |
| `helpers/kgara-case-sort.helper.ts` | sắp theo chiPhi, loiNhuan, phần chia | Sửa 2.2.1 |
| `services/kgara-case-lookup.service.ts` | ChiPhi, LoiNhuan, margin, costBreakdown cho drawer | Sửa 2.2.2 |
| `controllers/kgara-case-financial.controller.ts` | targetCost, lãi dự kiến, còn phải trả | Sửa 2.2.2, 2.3.1 |
| `helpers/kgara-case-financial-parser.helper.ts` | HH chung đọc sai khóa `TienHoaHong` | Sửa 2.2.2. Phân loại journal 1541/1542/1543/521 giữ nguyên |
| `services/garage-dashboard-stats.service.ts` | tổng chi phí, lãi theo phân khúc; đã chi và còn phải chi | Sửa 2.2.3, 2.3.1 |
| `services/garage-checkpoint.service.ts` | tổng chi phí, lãi theo tháng, tuần, ngày | Sửa 2.2.3 |
| `helpers/garage-checkpoint-case-item.mapper.ts` | chi phí, lãi từng phiếu | Sửa 2.2.3 |
| `helpers/garage-cases-dashboard.builder.ts` | nhận tổng từ danh sách | Tự đúng; kiểm bằng spec ở 2.2.3 |
| `services/garage-customer-stats.service.ts` | tổng chi phí, lãi theo khách | Sửa 2.2.4. `paidAmount` là tiền thu, giữ |
| `services/kgara-customer-cases-detail.service.ts` | chi phí, đã chi | Sửa 2.2.4, 2.3.1 |
| `services/garage-monthly-receivables-breakdown.service.ts` | chi phí, đã chi, phần KH/BH | Sửa 2.2.4, 2.2.7, 2.3.1 |
| `helpers/garage-receivables-classification.helper.ts` | nhận chi phí, đã chi từ nơi gọi | Sửa 2.2.4 ở nơi truyền vào |
| `services/garage-debts-analytics.service.ts` | phải trả, đã trả, tuổi nợ | Sửa 2.2.4, 2.2.8: phải trả không gồm HH chung (tạm); đã trả cộng HH môi giới, giám định viên đã chi |
| `services/engines/kgara-suppliers-debt-query.engine.ts` | màn "Công nợ phải trả theo biển số xe" | Sửa 2.2.4 (D10), cùng quy tắc trên |
| `helpers/garage-payable-settlement.helper.ts` | SQL đã trả, còn phải trả | Giữ phần tổng settlement; phần hoa hồng đã chi nằm ở util mới (D10) |
| `services/garage-smart-settlement.service.ts` | số cần chi khi ghép giao dịch | Sửa 2.3.1: cùng số "còn phải chi" của phiếu |
| `helpers/kgara-case-dues.helper.ts` | phần KH/BH | 2.2.7: KH, BH giữ số KGara; HH chung chưa phân bên ở `getCaseUnassignedDue`, SQL ở `kgara-case-dues-sql.helper.ts` |
| `helpers/kgara-case-receipt-payer.helper.ts`, `scripts/backfill-receipt-payer-type.ts` | dùng `getCaseReceivableDues` | Tự đúng theo helper trên; không chạy lại backfill |
| `helpers/kgara-completed-cases-sheet.builder.ts` | tự tính chi phí, lãi, phần chia, đã trả | Sửa 2.2.6, 2.2.7, 2.3.1 |
| `helpers/kgara-completed-cases-columns.const.ts`, `kgara-case-pnl-columns.const.ts`, `kgara-excel-column-styles.helper.ts` | định nghĩa cột Excel | Sửa 2.2.6 (3 cột hoa hồng) |
| `services/kgara-completed-cases-export.service.ts` | đã trả từ settlement; tìm theo `chiPhi` | Sửa 2.3.1 (đã trả). Tìm kiếm giữ |
| `helpers/kgara-cost-enricher.helper.ts`, `services/kgara-case-services-export.service.ts` | chi phí theo dòng dịch vụ từ journal | Giữ: HH chung là khoản cấp phiếu, không phân vào dòng |
| `services/garage-pnl.service.ts` | COGS, HHBH, phần OJ | Sửa 2.3.2: giá vốn gồm HH chung; HHBH giữ nguyên |
| `helpers/garage-pnl-month`, `garage-pnl-period`, `garage-period-pnl*`, `services/garage-period-report-queries`, `garage-opex-export` | nhận kết quả `getPnlReport` | Tự đúng; kiểm bằng spec ở 2.3.2 |
| `hub/handlers/garage-pnl-commission.handler.ts` | ghi phiếu hoa hồng 10% từ số P&L | Giữ code; chặn bởi điểm duyệt 2.3.2 |
| `services/garage-opex.service.ts`, `helpers/garage-opex-query.builder.ts`, `garage-cashflow-opex-sync.helper.ts`, `hub/handlers/garage-cashflow-settle.handler.ts` | dòng chi phí từ phiếu chi `4. HHBH` | Giữ nguyên |
| `helpers/garage-cashflow-payment-rules.ts`, `garage-cashflow-catalog.ts` | nội dung chi hoa hồng, `shouldHaveSettlement` | Sửa 2.1.3: thêm `6.1`, `6.2`, `6.3` vào danh mục và nhóm nội dung hoa hồng; các nội dung hoa hồng khác giữ nguyên |
| `services/sync-case.service.ts`, `sync-gross-profit*.service.ts`, `kgara-client.service.ts` | ghi số gốc KGara vào `kgara_*` | Giữ (D: V1 tính lúc đọc, không ghi đè) |
| `utils/kgara-parser.util.ts` (`resolveStoredNetPayable`) | tổng phải thu | Giữ: phải thu không đổi |
| `controllers/kgara-reports.controller.ts` (`reports/gross-profit-detail`) | trả thẳng dữ liệu KGara | Giữ |
| `scripts/import-omoda-cases.ts` | script nhập cũ | Giữ |

## 2. API V2 và phần chung

| File | Phân loại |
|---|---|
| `cases-garage/rules/case-money.rules.ts`, `case-warnings.rules.ts` | Sửa 2.4.1 |
| `cases-garage/services/case-projector.service.ts`, `rules/case-amounts.rules.ts`, entity | Sửa 1.1.1, 2.4.2 |
| `cases-garage/legacy-source/legacy-case-cost.ts` | Đã sửa 2.4.1: `resolveLegacyCasePayable`, phải trả **không** gồm HH chung (tạm), giữ sửa đè |
| `cases-garage/helpers/case-payable.sql.ts`, `case-query.money.ts`, `case-query.columns.ts`, `case-list-item.mapper.ts`, `debts-garage/helpers/garage-debt-sql.helper.ts`, `debts-garage/services/garage-debt-ledger.projector.ts` | Đã sửa 2.4.1 (bổ sung): mọi chỗ đọc `cases_garage.cost` làm số phải trả đều trừ HH chung (đối soát `debts-flow-garage` dùng lại biểu thức này) |
| `cases-garage/legacy-source/legacy-case.reader.ts`, `legacy-case.sql.ts` (`legacySettledSumSql('PAYMENT')`), `rules/case-settlement.rules.ts` | Đã sửa 2.4.2 (bổ sung so với plan): "đã chi" V2 cộng hoa hồng đã chi theo D8, biểu thức ở `legacy-case-commission.sql.ts`. Cảnh báo dựa trên từng dòng settlement giữ nguyên |
| `cases-garage/helpers/kgara-case-quote.mapper.ts` | Đã sửa 2.4.3 (đọc `TienFeedback`) |
| `cases-garage/helpers/case-quote-backfill.plan.ts`, `case-backfill-restore.plan.ts` | Đã sửa 2.5.3 (file bản 3; đọc được file thiếu cột HH chung) |
| `cases-garage/export/*` (cột, sheet phiếu), `rules/case-export.rules.ts` | Đã sửa 2.4.4 |
| `cases-garage` sheet lãi lỗ, dashboard; `case-list*.mapper.ts`, `case-query.columns.ts`, `case-financials-query.service.ts`, `case-traceability.mapper.ts` | Tự đúng theo cột đã lưu; kiểm bằng spec |
| `cases-garage/legacy-source/legacy-gross-profit.reader.ts` | Phiếu khớp vụ việc tự đúng (đọc `cases_garage`); dòng không khớp giữ số sổ KGara. Đã thêm cột HH chung ở 2.4.4 |
| `cases-garage/legacy-source/legacy-case-backfill.source.ts` | Giữ: đã đọc `raw_data` |
| `debts-garage/helpers/garage-debt-origin.builder.ts`, `dto/query-debt-ledger.dto.ts`, `services/debt-party.service.ts` | Đã sửa 2.5.1 (cả `legacy-source/legacy-case-cost.ts`, projector) |
| `debts-garage/helpers/garage-debt-sql.helper.ts` (`PAYABLE_EXPRS`, `PAYMENT_BY_CASE_JOIN`), `services/debts-analytics.service.ts` | Đã sửa 2.5.1: đã trả cộng hoa hồng đã chi |
| `debts-garage/helpers/ledger-read.helper.ts`, `services/supplier-debt-query.service.ts` | Giữ (D10): cộng mọi dòng `PAYABLE` theo biển số, không lọc loại đối tượng |
| `debts-garage/services/time-horizon-cases.service.ts` | Giữ: chỉ dùng điều kiện lọc |
| `debts-garage/helpers/legacy-kgara-debt-read.helper.ts` | Giữ: không nơi nào gọi |
| `debts-flow-garage/helpers/voucher-allocation.planner.ts`, `services/garage-voucher-allocation.service.ts` | Đã sửa 2.5.2: phiếu chi thường chỉ vào `SUPPLIER`; phiếu `6.x` không phân bổ ở bước này. `garage-debts-flow.service.ts` đồng bộ lại vụ việc sau mỗi phiếu chi; `garage-debt-allocation-flow.service.ts` chặn phân bổ tay |
| `debts-flow-garage/legacy/legacy-allocation-plan.helper.ts`, `legacy-allocation-sync.service.ts`, `legacy-commission-plan.helper.ts`, `legacy-commission.reader.ts` | Đã sửa 2.5.2: phân bổ hoa hồng dựng từ phiếu `6.1`/`6.2` và khoản ghi nhận cũ; chuyển `WITHIN_PAID`. `legacy-projector.service.ts` không đổi |
| `debts-flow-garage/legacy/legacy-kgara-mirror.service.ts`, `legacy-voucher.mapper.ts` | Không đổi. Spec 2.5.2 chứng minh phiếu `6.3`, `12` không tạo settlement V1 |
| `debts-flow-garage/helpers/garage-debts-reconcile.sql.ts` | Đã sửa 2.5.1: vế V1 và V2 cùng cộng HH môi giới, giám định viên đã chi; vế sổ nợ cộng mọi dòng phải trả |
| `debts-flow-garage/scripts/resync-garage-payable-costs.ts` | Sửa 4.2.3: bổ sung phân bổ phiếu chi |
| `common/services/document-traceability.service.ts` | Sửa 2.2.6 |
| `erp-invoices-core` dashboard hóa đơn (`remainingPayable`) | Giữ: là số dư hóa đơn |

## 3. Web

**Sửa**

| File | Việc | Task |
|---|---|---|
| `modules/garage/components/organisms/garage-case-preview/GarageCasePreview.helper.ts` (và `.type.ts`) | đọc `TienFeedback` | Đã sửa 3.1.1 |
| `.../quote-document-cost-summary/QuoteDocumentCostSummary.tsx`, `QuoteCommissionSection.tsx`, `QuoteCommissionBlock.tsx`, `QuoteProfitHighlightSection.tsx` | đủ 3 loại | 3.1.2 |
| `modules/garage/components/drawer/sections/GarageCaseBusinessPerformanceSection.tsx` | thêm HH chung | 3.1.2 |
| `.../garage-case-preview/GarageCaseFinancial.helper.ts` và locale vi/en | đổi nhãn "Chiết khấu phản hồi" thành "Hoa hồng chung" | 3.1.2 |
| `.../tables/financial-tree-rows/FinancialTreeCost.helper.ts` | đang tự cộng "đã chi" chỉ từ settlement: cộng thêm hoa hồng đã chi theo số API | 3.1.2 |
| `.../tables/financial-tree-rows/FinancialTreeReceivables.helper.ts` | đang đọc thẳng KH/BH của KGara: giữ số KGara, thêm dòng HH chung chưa phân bên (D3 tạm) | 3.1.2 |
| danh mục nội dung chi (`garageCashflowCatalog`, `PaymentContentCombobox`, `GarageCashflowTable.*`) và form phiếu V1, V2 | 3 nội dung chi mới, bắt buộc chọn phiếu dịch vụ | V1 xong (3.1.3); V2 chưa có form phiếu thu chi |
| `v2/core/cases-garage`: `GarageQuoteSummary.sections.ts`, `GarageQuoteCostStructure.tsx`, `GarageCasePerformance.rows.ts`, type, locale | 3 loại, cảnh báo | Xong 3.2.1 |
| `v2/modules/cases-garage/drawers/GarageCaseExportDrawer.columns.config.ts`, locale xuất | cột chọn | Xong 3.2.1 |

**Sửa lại 2026-11-30 (3.1.4):** các chỗ trừ `chiPhi - tienDaChi` không tự đúng từ 2.2.8 (HH chung không vào phải trả), đã chuyển sang `utils/garageCasePayable.ts`. Danh sách dưới chỉ còn đúng cho chỗ dùng số API tính sẵn.

**Tự đúng** (đọc hoặc trừ `chiPhi`, `loiNhuan`, `tienDaChi`, phần chia do API trả; điều kiện: API cộng hoa hồng đã chi vào `tienDaChi` ở 2.3.1):
bảng phiếu (`garage-cases-table/*`, `utils/garageCasesTable.ts`, `garageCaseViewPresets.ts`), `garage-payment-progress-card/*`, drawer công nợ, tháng, đối tác, khách hàng, phiếu theo phân loại, `garage-case-combobox`, `export/garageCasesExportColumns.ts`, `useGarageDashboardStats.ts`, `GarageRecentCasesTable.tsx`, `QuoteFinancialsTabContent.hook.ts`, `QuoteReceivablesTable.helper.tsx`, bảng chi phí báo giá, các dòng P&L khác.

**Giữ:** màn chi phí vận hành (`garage-opex-*`, `GarageOpex.tsx`, `garageOpexApi.ts`), `garageCashflowApi.ts`, fixtures, trang hướng dẫn.

## 4. Spec quét chống sót (làm ở 2.1.1)

Chặn file mới trong `kgara-api-core` đọc `gp.chi_phi`, `gp.loi_nhuan`, `c.chi_phi`, `c.loi_nhuan` mà không qua `kgara-commission.util`, trừ danh sách "Giữ" ở mục 1.

## 5. Điểm bổ sung so với plan đã duyệt

1. "Đã chi" của V2 (`legacy-case.reader.ts`, `legacy-case.sql.ts`) cũng phải cộng hoa hồng đã chi, nếu không V1 và V2 lệch (AC-2).
2. Hai cây tài chính của web V1 tự tính "đã chi" và phần KH/BH, không dùng số API.
3. Phiếu V2 sửa đè chi phí chỉ có một dòng NCC, nên phiếu chi hoa hồng của phiếu đó không trừ dòng nào và không cộng vào "đã chi" V2.

## D10: màn "Phải trả" gồm cả hoa hồng (anh chốt 2026-11-30)

**Đổi tạm cùng ngày:** HH chung đứng ngoài công nợ phải trả (xem mục "Tạm thời về HH chung" trong plan). Các câu và số đo dưới đây về HH chung chỉ còn để tham khảo.

Màn "Phải trả" V1 và V2 gom theo **biển số xe**, không theo nhà cung cấp, nên hiện tổng phải trả gồm cả 3 loại hoa hồng. Đã trả gồm settlement chi và hoa hồng đã chi theo D8. Chỉ sổ nợ chi tiết tách 4 dòng: NCC, HH chung, HH GĐV, HH môi giới. Quy tắc "Nợ NCC = chi phí − GĐV − MG" áp cho dòng `SUPPLIER` của sổ nợ. D10 thay câu "không quy hoa hồng cho nhà cung cấp trong engine" của task 2.2.4.

Số đo trên `erp_greenway_staging` (163 phiếu hoàn thành từ 2026-07-01, tính từ cột KGara): đang hiện 1.368.956.618, sau khi sửa 1.385.532.498 (thêm HH chung 16.575.880).

**Cần kiểm ở 2.5.1 và 4.2.3:** V1 tính còn phải trả theo cả phiếu, còn sổ nợ tính theo từng dòng. Phiếu có tiền đã trả NCC lớn hơn dòng NCC mới có thể làm hai bên lệch ở số còn phải trả. Dry-run 4.2.3 liệt kê các phiếu này để anh duyệt.

## Chi vượt phần NCC (2.5.5)
| Chỗ | Trạng thái |
|---|---|
| `kgara-api-core/utils/kgara-commission.sql.ts`, `helpers/kgara-case-paid.helper.ts`, `garage-payable-settlement.helper.ts`, `garage-dashboard-payable.helper.ts` | Đã sửa: một công thức cho mọi màn V1; chỗ gọi (danh sách, gợi ý đối soát, Excel, theo khách, theo tháng, tóm tắt tài chính) dùng `loadCasePaidExtras` |
| `cases-garage/legacy-source/legacy-case-commission.sql.ts`, `legacy-case.reader.ts`, `helpers/case-query.money.ts`, `case-list-item.mapper.ts`, `services/case-financials-query.service.ts` | Đã sửa |
| `debts-garage/helpers/garage-debt-sql.helper.ts`, `ledger-read.helper.ts`, `debts-flow-garage/helpers/garage-debts-reconcile.sql.ts` | Đã sửa |
| `debts-garage/services/debt-ledger-query.service.ts` | Giữ: từng dòng sổ nợ hiện số phân bổ thật, tổng chân bảng bằng tổng các dòng |

