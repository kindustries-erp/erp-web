# Một bố cục chung cho sao kê, sổ quỹ và thu chi garage V2

`Structure: /erp-api-structure + /erp-ui-structure (kèm /standardize-drawer)` · `Track: V2` · Slug: `cashflow-drawer-unify` · `Demo: đã có, sẽ thêm hai phần mới ở 1.1.2` · `Trang E2E: cashflow-drawer-unify`

Demo: http://100.75.67.115:5173/e2e/.artifacts/plan-cashflow-drawer-unify/index.html

## Phần bổ sung (đã duyệt 2026-12-27)

Bố cục chung bên dưới đã được duyệt, phần API đính kèm đã viết xong (chưa commit). Anh yêu cầu thêm hai ý, làm luôn trong cùng đợt vì cùng sửa hai drawer này.

### A. Chọn từng khoản phải thu, phải trả trong phiếu garage

**Hiện nay:** chọn phiếu dịch vụ rồi gõ một số tiền chung. Hệ thống tự chia: phiếu thu trừ bên trả trước, phiếu chi trừ vật tư kho trước rồi tới từng NCC. Người dùng không chọn được đang trả NCC nào.

**Sau khi làm:** chọn phiếu dịch vụ thì hiện bảng các khoản của phiếu đó.

```
Phiếu chi, GR-PDV-00123 · 51A-123.45                      [Bỏ]
    Khoản                      Phải trả     Còn nợ     Chi lần này
[x] NCC Sơn Minh Phát         3.000.000   3.000.000   [3.000.000]
[x] Vật tư kho                2.000.000   1.500.000   [1.000.000]
[ ] NCC Kính An Toàn            800.000     800.000   [         ]
[-] Hoa hồng môi giới           500.000     500.000   Lập phiếu riêng
[+ Thêm phiếu dịch vụ]
Khác [1.000.000]  Lý do [Phí gửi xe           ]
Tổng phiếu 5.000.000 = 4.000.000 trừ công nợ + 1.000.000 khác
```

Trong ví dụ, 4.000.000 đ trừ đúng vào hai khoản đã tick. 1.000.000 đ ở ô Khác vẫn nằm trong phiếu nhưng không trừ nợ, không tự ghi chi phí.

| Tình huống | Cách xử lý |
| :--- | :--- |
| Phiếu thu | Hiện khoản Khách hàng và Bảo hiểm. Phiếu chi hiện vật tư kho, từng NCC, hoa hồng môi giới, hoa hồng giám định viên |
| Tick một khoản | Điền sẵn số còn nợ, sửa được. Khoản đã hết nợ không tick được |
| Số tiền phiếu | Chưa gõ thì tự cộng từ các khoản và ô Khác. Đã gõ trước, hoặc phiếu lập từ sao kê, thì giữ nguyên số đó; phần chưa chọn khoản tự vào ô Khác |
| Ô Khác | Lớn hơn 0 thì phải ghi lý do |
| Nhập quá số còn nợ | Báo lỗi, gợi ý chuyển phần vượt sang Khác |
| Hoa hồng | Lập phiếu riêng từng loại (6.1, 6.2). Đã tick NCC thì dòng hoa hồng bị khóa kèm giải thích, và ngược lại. Tick hoa hồng thì tự chọn Nội dung tương ứng |
| Tick chỉ Khách hoặc chỉ Bảo hiểm | Tự chọn Bên trả và Nội dung theo khoản đó. Tick cả hai thì giữ Bên trả người dùng đã chọn |
| Phiếu dịch vụ chưa hoàn thành, chưa có công nợ | Bảng chỉ có một dòng "Thu trước" hoặc "Chi trước cho phiếu này", cách trừ sau đó như hiện nay |
| Nội dung vốn không trừ công nợ (HHBH, HH chung, vật tư tiêu hao, chi ngoài phiếu...) | Không cho tick, chỉ nhập số tiền gắn phiếu như hiện nay |
| Nhiều phiếu dịch vụ | Mỗi phiếu một bảng, một ô Khác chung cho cả phiếu thu chi |

- Phiếu chi chỉ trừ nợ khi Đã chi, như hiện nay. Lúc đó khoản đã chọn còn nợ ít hơn thì vẫn trừ vào đúng khoản đó và hiện là chi dư.
- Phiếu cũ, phiếu đối chiếu file, phiếu tạo từ "Vì sao còn nợ" và từ modal trong phiếu dịch vụ: vẫn tự chia như cũ. Mở phiếu cũ để sửa thì bảng hiện cách đang chia; không đổi số tiền thì giữ nguyên.
- Màn xem: tab con "Phiếu DV & công nợ" hiện các khoản đã trừ và ô Khác kèm lý do.

### B. Mã QR ở sao kê ngân hàng

- Hiện ở cột phải của màn tạo, xem, sửa; dùng lại thẻ QR của garage, có nút sao chép và lưu ảnh như bên đó.
- **Tiền vào:** tài khoản công ty của dòng sao kê. **Tiền ra:** ngân hàng và số tài khoản đối ứng.
- Tạo tay tiền ra: thêm hai ô Ngân hàng nhận và Số tài khoản nhận, lưu vào các cột đối ứng đã có. Nội dung chuyển khoản lấy theo Diễn giải.
- Dòng đã lưu chỉ xem QR vì là dữ liệu gốc. Thiếu số tài khoản hoặc không nhận ra ngân hàng thì ghi rõ thiếu gì, không dựng mã đoán. Trên `erp_demo`, 452/726 dòng tiền ra có số tài khoản đối ứng.
- Sổ quỹ không có QR vì là tiền mặt. Không cần migration.

### C. Ô Sao kê trong form thu chi garage (thêm và duyệt 2026-12-27)

**Hiện nay:** gắn sao kê chỉ làm được khi mở xem phiếu đã lưu (KINDU-6514). Form tạo và sửa chưa có ô này nên phải lưu, mở lại rồi mới gắn. Trên `erp_demo` chưa phiếu garage nào được gắn.

**Sau khi làm:** ngay dưới hàng Số tiền, Ngày, Hình thức, Nội dung có ô "Sao kê (không bắt buộc)".

| Tình huống | Cách xử lý |
| :--- | :--- |
| Khi nào hiện | Hình thức Chuyển khoản, Chuyển khoản khác hoặc Thẻ tín dụng; hoặc có phiếu dịch vụ trong phiếu đã xuất hóa đơn. Áp dụng cả phiếu thu và phiếu chi |
| Khi nào ẩn | Các trường hợp còn lại, phiếu dự kiến, và người không có quyền xem sao kê lẫn sổ quỹ |
| Không chọn | Vẫn lưu bình thường, gắn sau được như hiện nay |
| Gợi ý | Hiện số dòng khớp số tiền và lệch tối đa 3 ngày. Bấm "Chọn dòng" mở đúng hộp chọn đang có: tìm theo số tiền, nội dung, biển số, mã dòng. Không tự gắn |
| Có hóa đơn nhưng trả tiền mặt | Tìm ở sổ quỹ thay cho sao kê ngân hàng |
| Chưa gõ số tiền | Chọn dòng thì điền phần tiền chưa gắn của dòng đó và ngày giao dịch. Phần chưa chọn khoản nợ vào ô Khác |
| Đã gõ số tiền | Giữ số đã gõ. Vượt phần chưa gắn của dòng thì báo lỗi |
| Tài khoản công ty nhận tiền (phiếu thu) | Còn trống thì lấy theo dòng sao kê. Đã chọn khác tài khoản thì cảnh báo, vẫn cho lưu |
| Đổi sang trường hợp ẩn | Bỏ dòng đang chọn và báo một câu |
| Một dòng sao kê cho nhiều phiếu | Được, miễn tổng các phiếu không vượt số tiền của dòng |
| Lưu | Tạo phiếu, trừ nợ và gắn sao kê cùng một lần. Một phần lỗi thì không ghi gì |
| Sửa phiếu | Hiện dòng đang gắn; đổi hoặc bỏ gắn có hiệu lực khi bấm Lưu |

**Lỗi có sẵn sửa kèm:** sửa số tiền hoặc loại của phiếu đang gắn sao kê hiện không được kiểm lại, nên tổng phiếu có thể vượt số tiền của dòng. Lệnh sửa sẽ kiểm như lúc gắn.

**API** (`modules/cashflow-garage/`, không migration vì đã có cột `cashflow_management_id`)
- `GET vouchers/management-candidates` khi chưa có phiếu: nhận loại, số tiền, ngày, hình thức, biển số, `voucherId` khi đang sửa. Dùng chung câu SQL với route `:id/management-candidates`, thay phần đọc phiếu bằng tham số. Khai báo trước `vouchers/:id`.
- DTO tạo và sửa thêm `managementVoucherId` (sửa: `null` là bỏ gắn, không gửi là giữ nguyên). Kiểm quyền nguồn bằng `assertCanLink`, `assertCanUnlink`; ghi bằng `linkWithin`, `unlinkWithin` trong cùng transaction. Thứ tự khóa giữ như hiện nay: dãy số, công nợ, rồi dòng tiền.
- `garage-debts-flow.service.ts` đã 484 dòng, nên phần gắn đặt ở service riêng.
- Danh sách phiếu dịch vụ để chọn đọc thêm `hasInvoice` (`quote_detail.hasVatInvoice`).

**Web:** `GarageCashflowStatementField` trong module, dùng lại `GarageCashflowStatementPicker`; rule thuần `statementFieldState` quyết định hiện, ẩn, điền số. Phiếu lập từ "Vì sao còn nợ" đã có dòng tiền nên giữ thông báo hiện tại, không hiện ô này.

### Cách sửa phần bổ sung

**DB và API** (`erp/erp-api/src/v2/modules/cashflow-garage/`)
- Một migration chỉ thêm cột, cho phép rỗng: `cashflow_voucher_case_splits_garage.debt_lines` (jsonb, mỗi phần tử gồm loại đối tượng, `partyKey`, số tiền) và `cashflow_vouchers_garage.other_note`. Rỗng nghĩa là tự chia như cũ. Số tiền Khác = số tiền phiếu trừ tổng các dòng chia, không lưu lặp.
- Lưu theo loại đối tượng và `partyKey`, không theo id dòng nợ, vì dòng nợ có thể bị VOID rồi dựng lại.
- `GET vouchers/case-debt-lines?caseId=&voucherId=`: khoản gốc, đã trả, còn nợ; khi sửa thì cộng lại phần chính phiếu đó đã trừ. Quyền đọc và chi nhánh như `GET vouchers`; khai báo trước `vouchers/:id`.
- `CashflowVoucherCaseSplitDto` nhận `debtLines`; `voucher-case-split.rules.ts` kiểm tổng khoản = số tiền dòng chia, đúng chiều thu/chi, không trùng, không vượt còn nợ, không trộn hoa hồng với NCC, hoa hồng khớp Nội dung, và lý do ô Khác. Chỉ bắt lý do khi client gửi `debtLines`, để nơi gọi cũ không bị chặn.
- `GarageVoucherAllocationService.planForCase`: có `debtLines` thì trừ đúng khoản đã chọn, không thì gọi `planVoucherAllocation` như cũ. Khoản không còn thì phần tiền đó tự chia như cũ.
- `planRegularRelease` (tính lại hoa hồng): không rút tiền khỏi phiếu mà người dùng đã chọn rõ khoản. Đây là chỗ dễ làm mất lựa chọn nhất, có spec riêng. Hoa hồng vẫn tính như hiện nay theo Nội dung 6.1, 6.2.
- `GET vouchers/:id` trả thêm `debtLines`, `otherNote`.

**Web** (`erp/erp-web/src/v2/`)
- `core/cases-garage/…/garage-voucher-case-split-list/`: thêm `GarageVoucherDebtLineTable`, `GarageVoucherOtherAmount` và rule thuần (điền số, tính Khác, khóa hoa hồng). Trong drawer, bảng này thay ô số tiền và khối số liệu của dòng chia, bỏ nút chia đều, chia theo doanh thu.
- `modules/cashflow-vouchers-garage/`: query lấy khoản nợ; sửa `GarageCashflowDrawer.splits.hook.ts`, `.form.hook.ts`, phần kiểm ở `.statement`.
- `modules/cashflow-vouchers-management/`: `CashflowManagementPaymentQr` bọc `CashflowPaymentQrSection`, lấy ngân hàng từ `useBanksCatalog`, tài khoản công ty lọc theo `bankAccountId`, thêm rule đổi dòng sao kê sang thông tin QR.

**Tiền lệ:** KINDU-3125 (chia nhiều phiếu dịch vụ), KINDU-3057 (thông tin QR trên phiếu garage).

## Context

Sao kê, sổ quỹ và phiếu thu chi garage đều là dòng tiền, nhưng hai drawer được làm ở hai đợt khác nhau nên lệch nhau về thứ tự ô, tên gọi và kiểu hiển thị. Anh muốn những ô giống nhau thì nằm cùng chỗ, cùng tên; ô nào riêng thì để thành nhóm riêng.

Anh đã chọn:
- Làm ba màn **tạo, xem, sửa**. Bảng danh sách giữ nguyên.
- **Thêm Đính kèm** cho sao kê, sổ quỹ.
- Theo cấu trúc **tab và cột phải của drawer hóa đơn V2** để đỡ phải cuộn.

## Hiện tại lệch ở đâu

| | Sao kê, sổ quỹ | Thu chi garage |
| :--- | :--- | :--- |
| Số ô một hàng | 2 | 4 |
| Loại Thu/Chi | Ô chọn, nằm sau tài khoản và ngày | Nút Thu/Chi ở đầu |
| Đối tượng | Hai chỗ: "Tên đối ứng" và "Đối tác" | Một chỗ: "Đối tượng" |
| Ghi chú | Cuối nhóm Nhãn quản lý | Nhóm riêng, cạnh Đính kèm |
| Đính kèm | Không có | Tối đa 3 tệp |
| Mục lục trên đầu khi tạo | Không có | Có |
| Màn xem | Danh sách dọc, 4 tab chính | Lưới 2 cột, các nhóm xếp dọc, 2 tab chính |
| Khung | Cỡ vừa, một cột | Cỡ vừa, một cột |

## Bố cục mới, theo khung drawer hóa đơn V2

Lấy từ drawer hóa đơn: cỡ `XL`, **hai cột**, cột phải khoảng 320px và thu gọn được, nội dung dài chia vào **tab con** ở cột trái thay vì xếp dọc. Sao kê và garage dùng chung một khung.

### Tạo và sửa: hai cột, không chia tab

Không chia tab ở form, để ô bắt buộc và ô báo lỗi không bị giấu sau tab.

```
CỘT TRÁI                                                   CỘT PHẢI
THÔNG TIN                                                  ĐỐI TƯỢNG
 (•) Thu ( ) Chi      garage thêm: Phiếu dự kiến            garage: Bên trả, Đối tượng,
 [Số tiền] [Ngày] [Hình thức/Tài khoản] [Nội dung/Mục đích]          tài khoản, nội dung CK,
                                                                     thẻ QR
NHÓM RIÊNG                                                  sao kê: Đối tượng, Tên trên sao kê,
 garage: Xe và phiếu dịch vụ                                         Mã giao dịch, Diễn giải
 sao kê: Quản lý (Chi nhánh, Hóa đơn, TK hạch toán)         thẻ QR (chỉ ngân hàng)
[ĐÍNH KÈM]            [GHI CHÚ]
```

Bốn ô Số tiền, Ngày, Hình thức/Tài khoản, Nội dung/Mục đích nằm trên một hàng. Phần Đối tượng & QR của garage đang ở cuối, phải cuộn mới thấy, nay sang cột phải. Bỏ ô "Số tiền thanh toán" ở phần QR vì chỉ lặp lại số tiền phiếu.

### Xem: thông tin ở trên, tab con bên dưới

```
CỘT TRÁI                                                   CỘT PHẢI
 Loại | Số tiền | Ngày | Hình thức/Tài khoản                SỐ TIỀN: đã trừ, còn lại
 Nội dung/Mục đích | Mã | ô riêng                           ĐỐI TƯỢNG
 ─ tab con ───────────────────────────────                  garage: chuyển khoản & QR
 garage: Phiếu DV & công nợ | Sao kê | Đính kèm             sao kê: QR (chỉ ngân hàng), Quản lý
 sao kê: Cấn trừ | Liên kết | Đính kèm                      GHI CHÚ
```

| | Tab chính hiện nay | Sau khi làm |
| :--- | :--- | :--- |
| Garage | Chi tiết, Trừ công nợ | Một màn. "Trừ công nợ" thành tab con, gộp với phiếu dịch vụ |
| Sao kê | Chi tiết, Cấn trừ & liên kết, Chứng từ liên kết, Lịch sử | Chi tiết và Lịch sử. Tab con Liên kết gồm hóa đơn tra cứu, phiếu garage và sơ đồ chứng từ |

- Tab con có số đếm (tệp, chứng từ, phiếu dịch vụ). Mở sẵn tab con đầu tiên.
- Nút Cấn trừ, Gắn đối tượng của sao kê vẫn ở chân drawer khi đang ở tab con Cấn trừ. Phiếu cấn trừ đang soạn không mất khi đổi tab.
- Link và nơi gọi cũ đang mở thẳng tab cấn trừ, chứng từ, lịch sử vẫn mở đúng chỗ, theo cách `invoiceDrawerTabs.rule.ts` đang làm.
- Mục lục trên đầu: giữ ở form tạo và sửa của cả hai bên, vì cho biết nhóm nào còn thiếu. Màn xem bỏ mục lục vì đã có tab con.

### Tên gọi và kiểu ô

| Ô | Sau khi làm |
| :--- | :--- |
| Loại, Số tiền, Ngày, Đối tượng, Đính kèm, Ghi chú | Cùng tên, cùng chỗ, cùng kiểu ở cả hai bên. Số tiền đều có dòng "Bằng chữ" |
| Ngày | Sao kê giữ cả giờ. Bỏ nút "Bây giờ" vì mở form đã điền sẵn giờ hiện tại |
| Hình thức / Tài khoản | Cùng chỗ vì đều là "tiền đi đường nào" |
| Nội dung / Mục đích (B03) | Cùng chỗ vì đều là "khoản này là gì". Hai danh mục khác nhau nên giữ tên riêng |
| Đối tác → Đối tượng | Sao kê vẫn chọn từ danh mục, garage vẫn gõ tên có gợi ý |
| Tên đối ứng → Tên trên sao kê | Tên ngân hàng ghi, có thể khác danh mục. Sổ quỹ hiện là "Người nộp / nhận" |
| Mã tham chiếu → Mã giao dịch | Đúng tên đang dùng ở bảng |

**Sửa sao kê:** form giống lúc tạo, nhưng Loại, Số tiền, Ngày, Tài khoản, Mã giao dịch, Tên trên sao kê, Diễn giải bị khóa vì là dữ liệu gốc. Các ô sửa được giữ như hiện nay, thêm Đính kèm.

**Ví dụ:** thu 5.000.000 đ chuyển khoản ngày 27/12. Ở cả hai màn, kế toán bấm Thu, gõ số tiền, xem ngày, chọn đường tiền rồi nội dung, theo cùng thứ tự từ trái qua phải. Đối tượng luôn ở cột phải. Lưu xong mở lại, thông tin vẫn nằm đúng các chỗ đó.

**Mobile:** một cột, cột phải xếp xuống dưới cột trái; tab con vuốt ngang được. Nút Hủy trong form sao kê đổi thành "Đóng", vì "Hủy" bên garage nghĩa là hủy phiếu.

## Đính kèm cho sao kê, sổ quỹ

- Tối đa 3 tệp mỗi dòng như garage, dùng lại kho tệp V2. **Không migration**, vì bảng `file_attachments` nhận loại chứng từ dạng chữ.
- Xem cần quyền đọc, thêm và xóa cần quyền sửa của đúng nguồn (sao kê hoặc sổ quỹ), và đúng chi nhánh.
- Khi tạo: chọn tệp trước, lưu giao dịch xong mới tải lên. Tải lỗi thì giao dịch vẫn được lưu và có cảnh báo.
- Khi xem hoặc sửa: thêm và xóa tệp có hiệu lực ngay, như garage.
- **Quy tắc thêm:** lô import có dòng đã đính kèm tệp thì không hoàn tác được, giống dòng đã gắn hóa đơn. Phải xóa tệp trước, để không mất chứng từ.

## Phạm vi

**Trong đợt:** các phần trên, chỉ V2.
**Ngoài đợt:** bảng danh sách, V1, modal tạo phiếu trong phiếu dịch vụ (giữ 2 cột, vẫn tự chia), danh mục Nội dung và Mục đích, cách dựng công nợ gốc và hạch toán, chia lại phiếu cũ, staging, production. Logo ngân hàng bị vỡ ở thẻ QR trong ảnh thứ hai là lỗi khác, chưa xử lý trong đợt này.

## Tiền lệ trên Plane

KINDU-6496 và 6507 (khung hai cột, tab con của drawer hóa đơn), KINDU-6302 (bố cục phiếu chứng từ, đã có `V2DrawerInfoGrid`), KINDU-3124 và 3186 (form garage 4 cột, mục lục), KINDU-6514 (mục Sao kê trong phiếu garage). Đề xuất tạo Story mới có liên kết.

## Cách sửa

**API** (`erp/erp-api/src/v2/`)
- `core/platform/file-attachments/types/file-owner.types.ts`: thêm `CASHFLOW_MANAGEMENT_VOUCHER`.
- `modules/cashflow-vouchers-management/`: thêm `helpers/cashflow-management-file-owner.policy.ts` và `controllers/cashflow-management-attachments.controller.ts` (route `:id/attachments`), theo mẫu `cashflow-voucher-file-owner.policy.ts` và `cashflow-voucher-attachments.controller.ts` của garage. Kiểm quyền nguồn bằng `CashflowSourceAccessService.assertSource`; `@BranchScoped` như controller ghi hiện có.
- `services/cashflow-import.service.ts`: thêm đếm tệp đính kèm vào phần kiểm trước khi hoàn tác.

**Web** (`erp/erp-web/src/v2/`)
- `core/cashflow-vouchers/`: thêm khung chung cho form (`CashflowVoucherFormLayout`: vị trí Loại, bốn ô chính, nhóm riêng, Đính kèm, Ghi chú, Đối tượng) và cho màn xem (`CashflowVoucherDetailPane`: lưới thông tin trên, `V2TabBar` kiểu `UNDERLINE` dưới, như `InvoiceDetailPane.tsx`). Cột phải truyền qua `rightPanel` của `V2StandardDrawer`. Khung chỉ lo bố cục, không biết garage hay sao kê. Class lưới chuyển từ `GarageCaseVoucherForm.layout.ts` sang đây.
- `core/cases-garage/…/garage-case-voucher-form/`: bản dùng trong drawer theo khung chung, tách được phần Đối tượng & chuyển khoản ra cột phải; bản 2 cột trong modal giữ nguyên. Giữ `data-testid` cũ.
- `core/cashflow-vouchers/…/CashflowVoucherInfo.tsx`: chuyển sang `V2DrawerInfoGrid`.
- `core/cashflow-vouchers/…/cashflow-payment-qr/`: thêm kiểu xếp dọc cho cột hẹp, bỏ ô số tiền lặp.
- `modules/cashflow-vouchers-garage/drawers/garage-cashflow-drawer/`: khung `XL` hai cột, tab con khi xem.
- `modules/cashflow-vouchers-management/`: một form dùng cho cả tạo và sửa, thay `CashflowManualDrawer.form/.labels` và `CashflowManagementDrawer.form`; thêm mục lục khi tạo, `cashflowManagementFilesApi` dựng từ `createV2OwnerFilesApi`, `V2PendingFilesField`, `V2AttachmentsPanel`; sửa `.tabs`, `.summary`, `.rows`, `.steps`, `.nav.hook`; thêm rule đổi khóa tab cũ sang tab con. Payload tạo và sửa không đổi, trừ hai ô tài khoản nhận ở phần B.
- Nhãn mới có đủ tiếng Việt và tiếng Anh.

## Task

Sau khi duyệt: cập nhật plan trong `erp/erp-web/.agents/plans/cashflow-drawer-unify/`, thêm các task mới vào Story KINDU-6519 trước khi sửa code.

- [x] 1.1.1 Trang demo HTML bố cục (KINDU-6520): đã dựng, anh đã duyệt.
- [x] 1.1.2 **Mới.** Thêm vào demo bảng khoản phải thu, phải trả, ô Khác và QR sao kê, bấm thử được. Gửi link, **chờ anh xem cả bố cục rồi mới làm giao diện**.
- [x] 1.2.1 API đính kèm sao kê, sổ quỹ (KINDU-6521).
- [x] 1.2.2 API chặn hoàn tác lô có tệp đính kèm (KINDU-6522).
- [x] 1.3.1 **Mới.** Migration, entity, DTO; chạy trên `erp_demo`, thử up và down. DoD: dữ liệu cũ không đổi.
- [x] 1.3.2 **Mới.** API danh sách khoản nợ, luật kiểm, trừ đúng khoản đã chọn, giữ lựa chọn khi tính lại hoa hồng; spec (làm trong lúc chờ anh xem demo).
- [x] 1.3.3 **Thêm, đã duyệt 2026-12-27.** API: tìm dòng sao kê khi chưa có phiếu, gắn và bỏ gắn trong lệnh tạo, sửa, kiểm lại khi sửa phiếu đang gắn; spec, smoke.
- [x] 2.1.4 **Thêm, đã duyệt 2026-12-27.** Web: ô Sao kê trong form garage, test, story (sau 2.1.3).
- [x] 2.1.3 **Mới.** Web: bảng khoản nợ và ô Khác trong form garage, test, story (sau 2.1.2).
- [x] 2.2.3 **Mới.** Web: QR và hai ô tài khoản nhận ở sao kê, test, story (sau 2.2.2).
- [x] 2.1.1 Web: hai khung chung (form, màn xem), QR kiểu xếp dọc, test, story.
- [x] 2.1.2 Web: form garage theo khung hai cột.
- [x] 2.2.1 Web: form tạo sao kê, sổ quỹ theo khung chung, có mục lục và đính kèm.
- [x] 2.2.2 Web: màn sửa sao kê dùng cùng form, ô gốc bị khóa.
- [x] 2.3.1 Web: màn xem garage, tab con và cột phải.
- [x] 2.3.2 Web: màn xem sao kê, tab con và cột phải, giữ link tab cũ.
- [x] 3.1.1 QC: smoke API đính kèm; E2E kèm trang hướng dẫn dạng lưu đồ.
- [x] 3.1.2 Cập nhật skill hai module, `debts-flow-garage`, `erp-garage-debts` (luật chọn khoản, ô Khác), `standardize-drawer`, `erp-e2e-*`; `/sync-agents`; `/erp-local-changes-audit`. AFFiNE chưa có note về sao kê; kiểm note "Garage Cashflow" và sửa nếu mâu thuẫn.

## Verification

| Điều cần đạt | Cách kiểm |
| :--- | :--- |
| Ô chung cùng chỗ, cùng tên | Test so thứ tự nhóm và nhãn của hai form; E2E đo vị trí bốn ô chính ở hai drawer |
| Ít phải cuộn | E2E ở 1440×900: form của cả hai bên thấy đủ cột trái, màn xem thấy đủ thông tin và tab con mà không cuộn. Cột phải phiếu chi garage (nhiều ô nhất, có QR) đo ngay ở bước demo. 390×844 không tràn ngang |
| Tab cũ mở đúng | Test rule đổi khóa tab; E2E mở link cấn trừ, chứng từ, lịch sử |
| Đổi tab không mất dữ liệu | Test phiếu cấn trừ đang soạn và ô đang sửa còn nguyên khi đổi tab con |
| Dữ liệu lưu không đổi | Test payload tạo và sửa của hai bên giữ nguyên kết quả cũ |
| Ô gốc của sao kê không sửa được | Test form sửa: ô bị khóa, payload chỉ có nhãn đã đổi |
| Đính kèm | Smoke: tải 3 tệp, tệp thứ 4 bị chặn, xem, xóa, hoàn tác lô có tệp bị chặn, xóa tệp rồi hoàn tác được. Sai nguồn hoặc sai chi nhánh bị 403, kiểm bằng spec |
| Trừ đúng khoản đã chọn | Smoke trên `erp_demo`: chi cho NCC thứ hai thì dòng vật tư kho không đổi; thu cả Khách và Bảo hiểm; hủy phiếu thì nợ về như cũ; phần Khác không trừ nợ |
| Tính lại không đổi lựa chọn | Spec: chạy `syncCase` hai lần, có hoa hồng `WITHIN_PAID`, dòng nợ VOID rồi dựng lại |
| Phiếu cũ không đổi | Spec phiếu không có `debtLines` cho kết quả như cũ; so tổng số dư `debts_garage` trên `erp_demo` trước và sau migration |
| Bị chặn đúng | Spec và E2E: vượt còn nợ, trộn hoa hồng với NCC, Khác thiếu lý do, sai chi nhánh |
| Gắn sao kê ngay khi lập phiếu | Smoke trên `erp_demo`: tạo kèm dòng sao kê; dòng không đủ tiền hoặc ngược chiều thì không tạo phiếu, nợ không đổi; sửa để đổi dòng, bỏ gắn; sửa số tiền vượt dòng bị chặn; thiếu quyền nguồn bị 403 (spec) |
| Ô Sao kê hiện đúng lúc | Test rule theo hình thức, hóa đơn, phiếu dự kiến, quyền; E2E lưu phiếu bỏ trống ô này vẫn được |
| QR sao kê đúng | Test giải mã nội dung QR: đúng ngân hàng, tài khoản, số tiền cho tiền vào và tiền ra; thiếu dữ liệu và sổ quỹ không có mã |
| Không hỏng luồng cũ | E2E `garage-cashflow-rules`, `cashflow-management-write-v2`, `cashflow-management-v2`, `garage-cashflow-v2`, `garage-cashflow-splits`, `garage-voucher-statement-link`, `cashflow-netoff-v2`; sửa selector theo nhãn và tab mới |

- Chạy `bunx jest` cho `cashflow-vouchers-management`, `cashflow-garage`, `debt-diagnosis-garage`, `cases-garage`; `bunx vitest --run` cho `core/cashflow-vouchers`, `core/cases-garage`, hai module và `modules/cases-garage`; type-check, eslint cả hai repo.
- Smoke và E2E có ghi dữ liệu thử, chỉ trên `erp_demo` (xác nhận bằng `SELECT current_database()`), tài khoản `ai-test-*`, tự dọn sau khi chạy. Không đụng V1.
- Cổng 10003 và 5173 anh đang tự chạy; em hỏi trước nếu cần khởi động lại.
- Phát hành theo thứ tự migration, API, web. Commit và push chỉ khi anh yêu cầu. Rollback: revert commit từng repo; hai cột mới để lại không ảnh hưởng code cũ, các khoản đã trừ vẫn nằm trong sổ nợ; tệp đã tải lên vẫn còn trong kho.

Consistency Check: đạt. Demo hiện có mới gồm bố cục; hai phần mới thêm ở 1.1.2 vì chế độ plan không cho ghi file, và dừng chờ anh xem trước khi viết giao diện.

## Plane

Story KINDU-6519; task KINDU-6520 (1.1.1), 6531 (1.1.2), 6521 (1.2.1), 6522 (1.2.2), 6532 (1.3.1), 6533 (1.3.2), 6523 (2.1.1), 6524 (2.1.2), 6534 (2.1.3), 6525 (2.2.1), 6526 (2.2.2), 6535 (2.2.3), 6527 (2.3.1), 6528 (2.3.2), 6529 (3.1.1), 6530 (3.1.2). Module `cashflow-drawer-unify`, Cycle 2026-12-29.

## ⏸️ Session Checkpoint

- 2026-12-28: code, test, E2E, skill và audit của cả hai repo đã xong. Chưa commit, chờ anh duyệt.
- Trang hướng dẫn: http://100.75.67.115:5173/e2e/.artifacts/cashflow-drawer-unify/index.html (18/18).
- Chưa làm: đồng bộ xuống Greenway staging (có migration `20261227100000`), production.
