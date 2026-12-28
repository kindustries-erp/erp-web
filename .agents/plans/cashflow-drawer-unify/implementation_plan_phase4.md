# Thu dư, "Khác của phiếu này" và mã QR gọn

`Structure: /erp-api-structure + /erp-ui-structure (kèm /standardize-drawer)` · `Track: V2` · `Plane: Story KINDU-6519 (đang mở), thêm task mới` · `Trang E2E: cashflow-drawer-unify (cập nhật)`

`Demo: chưa có trang riêng.` Chế độ plan không cho ghi file, nên hình minh họa nằm ngay trong plan. Đợt này chỉ thêm một dòng vào bảng đã có và bớt chữ trên thẻ QR.

## Context

Đợt `cashflow-drawer-unify` đã code và test xong, chưa commit. Khi anh hỏi lại, em thấy ba chỗ chưa ổn:

1. **Khách trả thừa bị ghi sai chỗ.** Nhập quá số còn nợ thì form báo lỗi và bảo chuyển sang ô Khác, nên cột Thu dư, Chi dư có sẵn của phiếu dịch vụ không nhận được số này.
2. **Khoản khác của một phiếu dịch vụ bị mất liên kết.** Ô Khác chung cho cả phiếu thu chi. Phiếu chỉ có khoản khác thì không lưu được, vì bắt tick ít nhất một khoản nợ.
3. **Thẻ QR lặp thông tin.** Tên, số tài khoản, số tiền, nội dung đã có ở các ô bên trên.

## Sau khi làm

```
Phiếu thu, GR-PDV-00123 · 51A-123.45                       [Bỏ]
    Khoản                 Phải thu     Còn nợ     Thu lần này
[x] Khách hàng           3.000.000   3.000.000   [3.500.000]
                                          Thu dư 500.000
[ ] Bảo hiểm             2.000.000   2.000.000   [         ]
[x] Khác của phiếu này   Lý do [Tiền gửi xe    ]  [  200.000]
[+ Thêm phiếu dịch vụ]
Khác, không thuộc phiếu DV nào [0]   Lý do [            ]
Tổng phiếu 3.700.000 = 3.500.000 trừ công nợ + 200.000 khác
```

Lưu xong, phiếu dịch vụ hết nợ phần khách, cột Thu dư là 500.000. 200.000 tiền gửi xe hiện thành khoản riêng, không vào Thu dư.

### A. Thu dư, Chi dư

| Tình huống | Cách xử lý |
| :--- | :--- |
| Nhập quá số còn nợ của Khách, Bảo hiểm, vật tư kho, NCC | Cho lưu, hiện cảnh báo "Thu dư" hoặc "Chi dư" kèm số tiền tại dòng đó. Phần dư tự lên cột đang có |
| Khoản đã hết nợ | Tick được, ô tiền để trống cho người dùng gõ; toàn bộ số gõ là dư |
| Hoa hồng môi giới, giám định viên | Vẫn không cho vượt, như hiện nay |
| Người khác vừa thu khoản đó trong lúc mình đang nhập | API báo số còn nợ đã đổi và chưa lưu. Form tải lại số mới, hiện cảnh báo dư, bấm lưu lần nữa mới ghi. Tránh thu, chi trùng mà không ai biết |

### B. Khác của phiếu này

- Mỗi phiếu dịch vụ có một dòng Khác gồm số tiền và lý do bắt buộc. Có thể tick một mình, không cần chọn khoản nợ. Phiếu dịch vụ chưa có công nợ cũng dùng được.
- Không trừ nợ, không tính vào đã thu, đã chi, Thu dư, Chi dư của phiếu dịch vụ.
- **Phiếu chi:** phần này vào **Giá vốn của kỳ**, nhóm "Chi ngoài phiếu dịch vụ", khi phiếu Đã duyệt hoặc Đã chi, giống nội dung 12. Hủy hoặc bỏ dòng Khác thì khoản giá vốn mất theo.
- **Phiếu thu:** chỉ ghi nhận tiền đã thu, không tự cộng doanh thu, không tự lập hóa đơn.
- Nội dung chi vốn không trừ nợ (nội dung 12, vật tư tiêu hao, HHBH...) giữ cách nhập một số tiền như hiện nay, không có dòng Khác để khỏi ghi giá vốn hai lần.
- Ô Khác chung vẫn giữ cho tiền không thuộc phiếu dịch vụ nào: có lý do, không vào Giá vốn.
- **Trong phiếu dịch vụ:** danh sách phiếu thu chi hiện phần tiền của đúng phiếu đó, bên dưới ghi "Khác 200.000 · Tiền gửi xe"; phần tổng có thêm dòng Thu khác, Chi khác. Phiếu thu chi trả cho nhiều phiếu dịch vụ hiện chỉ thấy ở phiếu đầu tiên, sẽ sửa để thấy ở mọi phiếu liên quan.

**Đính chính:** tin trước em nói phần chi giúp "lãi của xe" đúng hơn. Hệ thống đang ghi nhóm này vào Giá vốn theo tháng và chi nhánh, không trừ vào lãi từng xe. Đợt này giữ đúng cách đó.

### C. Mã QR gọn

- Thẻ chỉ còn: logo VietQR, mã QR có logo ở giữa, logo Napas và logo ngân hàng. Bỏ tên, số tài khoản, số tiền, nội dung. Áp dụng cho cả sao kê và thu chi garage, ở tạo, sửa, xem.
- Màn xem trước đây dựa vào thẻ để hiện tài khoản, nên thêm các dòng Ngân hàng, Số tài khoản, Chủ tài khoản, Nội dung phía trên mã khi chỗ khác chưa có.
- Logo ngân hàng không tải được thì hiện tên ngân hàng, không để ảnh vỡ.
- Nút **Tải ảnh** vẫn xuất thẻ đầy đủ, vì người nhận ảnh không nhìn thấy các ô trong ERP.
- Drawer tạo QR và QR hàng loạt giữ nguyên.

## Phạm vi

**Ngoài đợt:** V1; phiếu thu lập thẳng từ dòng sao kê (vẫn chỉ chia theo phiếu dịch vụ; cần dòng Khác thì lập phiếu garage rồi chọn dòng ở ô Sao kê); lãi từng xe; tự tạo doanh thu hay hóa đơn; chuyển các số Khác đã nhập; staging, production.

**Tiền lệ:** KINDU-4960 (Thu dư, Chi dư ở tổng quan), KINDU-2544 (nội dung 12), KINDU-6534 (bảng khoản nợ). Dùng lại Story KINDU-6519.

## Cách sửa

**DB** (`erp-api/src/migrations/20261228100000-garage-voucher-case-other.ts`)
- `cashflow_voucher_case_splits_garage` thêm `other_amount numeric(18,2) not null default 0`, `other_note varchar(500)`.
- `amount` vẫn chỉ là phần trừ nợ, nên mọi chỗ đang cộng cột này giữ nguyên nghĩa. Đổi CHECK `amount > 0` thành `amount >= 0`, `other_amount >= 0`, tổng hai cột lớn hơn 0.
- Không backfill. `down` dừng và báo lỗi nếu đã có dòng dùng `other_amount`, để không mất dữ liệu.

**API** (`erp-api/src/v2/modules/cashflow-garage/`)
- `dto/create-cashflow-voucher-garage.dto.ts`: dòng chia nhận `otherAmount`, `otherNote`, cho `amount = 0`; khoản nợ nhận `acceptOver`.
- `helpers/voucher-debt-lines.rules.ts`: `assertDebtLineBalances` chỉ cho vượt khi có `acceptOver` và không phải hoa hồng; `assertVoucherDebtLines` kiểm lý do từng dòng Khác, chặn dòng Khác với nội dung không trừ nợ, và tính ô Khác chung = số tiền phiếu trừ mọi phần đã chia. Phần áp dư đã có sẵn trong `planPickedAllocation` (`allowOverpay`).
- `helpers/voucher-case-split.rules.ts`, `services/garage-voucher-case-split.service.ts`: tổng chia gồm cả `otherAmount`; lưu, đọc hai cột mới. `garage-voucher-allocation.service.ts` bỏ qua phần trừ nợ bằng 0.
- `operating-expenses-garage/helpers/voucher-opex.sync.ts`: nhận tổng `otherAmount`; phiếu chi nội dung trừ nợ hoặc hoa hồng 6.1, 6.2 có phần này thì ghi một dòng `CHI_NGOAI_PHIEU_DV`. Vẫn mỗi phiếu tối đa một dòng.
- `services/cashflow-voucher-garage-query.service.ts`: lọc `caseId` theo cả dòng chia; trả `caseShare` gồm phần trừ nợ, phần Khác, lý do. `voucher-case-splits.sql.ts` trả hai cột mới.
- Bỏ dòng trừ nợ bằng 0 ở `case-voucher-lines.sql.ts`, `diagnosis.sql.ts`, `reconciliation-garage.sql.ts`, `case-settlement-lines.reader.ts`.
- `garage-debts-flow.service.ts` đang 499 dòng: không thêm logic, phần mới đặt ở helper.

**Web** (`erp-web/src/v2/`)
- `core/cases-garage/components/garage-case-vouchers/`: thêm `GarageVoucherCaseOtherRow`, dùng trong `GarageVoucherCaseDebtCard`; `garageVoucherDebtLine.rule.ts` bỏ khóa khoản hết nợ (trừ hoa hồng) và thêm hàm tính số dư; cảnh báo dùng màu cảnh báo thay màu lỗi. `GarageCaseVoucherList` và helper tổng dùng `caseShare`.
- `modules/cashflow-vouchers-garage/drawers/garage-cashflow-drawer/`: `.money`, `.picks`, `.splits`, `.changes` thêm phần Khác theo phiếu; đổi lỗi `NO_LINE`, `LINE_OVER`; tab "Phiếu DV & công nợ" và cột phải hiện phần Khác từng phiếu.
- `core/transfer-qr-core`: thêm `TransferQrCardVariant.QR_ONLY`, dùng lại `TransferQrPaymentCardQrBlock`. `core/cashflow-vouchers/…/cashflow-payment-qr/`: kiểu xếp dọc dùng variant này, dựng thẻ `FULL` ẩn khi tải ảnh.
- Nhãn đủ tiếng Việt và tiếng Anh, có test và story.

## Task

Sau khi anh duyệt: tạo task con dưới KINDU-6519 trước khi sửa code, chép plan này vào `erp-web/.agents/plans/cashflow-drawer-unify/`.

- [ ] 4.1.1 Migration, entity, DTO; thử up, down, up trên `erp_demo`. DoD: tổng số dư `debts_garage` không đổi.
- [ ] 4.1.2 API luật Thu dư, Chi dư và `acceptOver`, spec.
- [ ] 4.1.3 API lưu, đọc Khác theo phiếu dịch vụ, spec.
- [ ] 4.1.4 API Giá vốn từ phần chi Khác, spec.
- [ ] 4.1.5 API danh sách phiếu thu chi theo phiếu dịch vụ, spec.
- [ ] 4.2.1 Web cảnh báo dư trong bảng khoản nợ, test, story.
- [ ] 4.2.2 Web dòng "Khác của phiếu này" trong form tạo, sửa, test, story.
- [ ] 4.2.3 Web màn xem phiếu thu chi và danh sách trong phiếu dịch vụ, test.
- [ ] 4.2.4 Web thẻ QR gọn cho sao kê và garage, test, story.
- [ ] 4.3.1 Smoke API và E2E, cập nhật trang hướng dẫn, xem từng ảnh.
- [ ] 4.3.2 Cập nhật skill `cashflow-vouchers-garage`, `debts-flow-garage`, `erp-garage-debts`, `cashflow-vouchers-management`; kiểm note AFFiNE liên quan; `/sync-agents`; `/erp-local-changes-audit` hai repo.

## Verification

| Điều cần đạt | Cách kiểm |
| :--- | :--- |
| Trả thừa lên đúng cột | Smoke: nợ 3.000.000, thu 3.500.000 thì còn nợ 0, Thu dư 500.000; hủy phiếu thì về như cũ. Làm tương tự với NCC |
| Không thu trùng âm thầm | Spec và smoke: vượt mà thiếu `acceptOver` bị 400, nợ không đổi. Hoa hồng vượt luôn bị chặn |
| Khác không đụng công nợ | Smoke: phiếu chỉ có Khác lưu được, nợ, đã thu, Thu dư không đổi; thiếu lý do bị chặn |
| Giá vốn đúng | Smoke: chi NCC 3.000.000 kèm Khác 500.000 thì Giá vốn tăng 500.000; sửa số, hủy phiếu thì đổi theo; nội dung 12 không bị ghi hai lần |
| Nhiều phiếu dịch vụ | Smoke: phiếu chia hai phiếu dịch vụ hiện ở cả hai, mỗi bên đúng phần tiền |
| Tính lại không đổi | Spec: `syncCase` hai lần, số dư và phần Khác giữ nguyên |
| Phiếu cũ không đổi | Spec phiếu không có dòng Khác; so tổng nợ và Giá vốn trên `erp_demo` trước, sau migration |
| QR gọn, quét đúng | Test giải mã nội dung QR; E2E chụp sao kê, garage ở 1440 và 390px; giả lập logo lỗi; ảnh tải về vẫn đủ thông tin |
| Không hỏng luồng cũ | Smoke khoản nợ, sao kê, đính kèm; E2E `cashflow-drawer-unify`, `garage-cashflow-rules`, `garage-cashflow-splits`, `garage-cashflow-v2`, `garage-voucher-statement-link`, `cashflow-management-write-v2`, `garage-debt-excess` |

- `bunx jest` cho `cashflow-garage`, `cases-garage`, `operating-expenses-garage`, `debt-diagnosis-garage`; `bunx vitest --run` cho `core/cases-garage`, `core/cashflow-vouchers`, `core/transfer-qr-core` và ba module liên quan; type-check, eslint hai repo.
- Migration, smoke, E2E chỉ chạy trên `erp_demo` sau khi xác nhận `SELECT current_database()`, dùng tài khoản `ai-test-*`, dọn dữ liệu thử sau khi chạy. Cổng 10003 và 5173 anh đang tự chạy, em hỏi trước nếu cần khởi động lại.
- Phát hành theo thứ tự hai migration (`20261227100000`, `20261228100000`), API, web. Chỉ commit và push khi anh yêu cầu.
- Rollback: chạy lại code cũ thì cột mới không ảnh hưởng phiếu thường. Phiếu đã có dòng Khác sẽ không hiện phần đó cho tới khi nâng cấp lại; tiền và công nợ không đổi.

Consistency Check: đạt, trừ việc chưa có trang demo HTML như đã ghi ở đầu plan.

## ⏸️ Session Checkpoint

- 2026-12-28: code, test, smoke, E2E (23/23) và skill của đợt 4 đã xong. Chưa commit, chờ anh duyệt.
- Cột Thu dư ngoài danh sách phiếu dịch vụ vẫn tính trên cả phiếu: khách dư mà bảo hiểm còn nợ thì bằng 0. Chờ anh quyết có đổi không.
