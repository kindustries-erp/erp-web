# cases-garage V2: quy tắc tính tiền (đã duyệt 2026-11-29)

Số liệu: DB `erp_greenway_staging`, đo ngày 2026-11-29, phiên chỉ đọc, 768 phiếu (đều là phiếu đồng bộ KGara, chưa có phiếu nhập tay, chưa có field nào bị sửa đè).
Số ở mục 1–3 đo **trước** khi đồng bộ lại chi tiết (task 2.0.11); dry-run 2.0.7 sẽ cho số mới. Chạy lại: `erp-api/scripts/analyze-cases-garage-money.ts .env`. Một số số mô phỏng ở mục 1 và 3 đo bằng truy vấn chỉ đọc riêng; script bất biến (task 4.1.2) sẽ kiểm lại toàn bộ.

Ký hiệu: `KG.x` là khóa `x` trong payload KGara. `LG` là báo cáo lãi gộp KGara (`doanh_thu`, `chi_phi`, `journal_items`). `TK521` là tổng bút toán giảm trừ doanh thu trong `journal_items`.

## 1. Bốn lỗi đang có trên số V2 hiện tại

| # | Lỗi | Ảnh hưởng đo được |
| :-- | :--- | :--- |
| L1 | **Phiếu chưa hoàn thành được tính lãi.** Chưa có chi phí nên doanh thu thành lãi | Tổng lãi ở danh sách 4,386 tỷ; riêng phiếu hoàn thành là 2,193 tỷ. Chênh 2,192 tỷ |
| L2 | **VAT lấy phần khách (`KG.TienThueKH`)**, bỏ phần bảo hiểm | 92 phiếu thiếu, tổng 214.621.553 so với đúng 272.688.444 |
| L3 | **Chiết khấu bị tính vào chi phí** (TK521 nằm trong `LG.chi_phi`, còn `LG.doanh_thu` là số trước chiết khấu) | 61 phiếu; doanh thu và chi phí cùng bị đội 77.042.506. Lãi không đổi |
| L4 | **"Có hóa đơn thuế" suy từ VAT > 0** | 283 phiếu được coi là có, trong khi KGara chỉ đánh dấu đã tạo hóa đơn ở 4 phiếu |

L1, L2, L4 là quy tắc của bản V2 em làm trước đó. L3 đến từ cách lãi gộp đang được ghi nhận.

## 2. Quy tắc từng khoản

### 2.1 Phải thu

| Khoản | Quy tắc V2 | Khi thiếu hoặc mâu thuẫn | Số đổi so với V2 hiện tại |
| :--- | :--- | :--- | :--- |
| Tổng phải thu | `KG.TongTienThanhToan` (sau chiết khấu, gồm VAT). Bất biến `= TongTienHang + TienThue` đúng 755/755 | 13 phiếu chưa có chi tiết: lấy `KG.TienCoThue`, cảnh báo `NO_DETAIL` | 0 phiếu |
| VAT | `KG.TienThue`. Bằng `TienThueKH + TienThueBH` đúng 755/755 | Chưa có chi tiết: để trống | **92 phiếu, +58.066.891** |
| Có VAT | VAT > 0. **Đổi tên** cột và bộ lọc "Có hóa đơn thuế" thành "Có VAT" (câu hỏi Q4) | | Chỉ đổi tên |
| Phải thu BH | Giữ: `KG.TienThanhToanBH`; thiếu thì `TienBaoHiemDuyet` nếu xe bảo hiểm; còn lại 0 | `KH + BH` khác tổng: giữ số KGara, cảnh báo `SPLIT_MISMATCH` (20 phiếu) | 0 phiếu |
| Phải thu KH | Giữ: `KG.TienThanhToanKH`; thiếu thì tổng trừ phần BH | như trên | 0 phiếu |

**Đầu phiếu bị cũ (16 phiếu trước đồng bộ thử).** Đồng bộ danh sách ghi đè `TienCoThue`, còn `TongTienThanhToan` giữ nguyên từ lần tải chi tiết cũ (cảnh báo `HEADER_STALE`).

**Đã xác nhận bằng đồng bộ chi tiết 3 phiếu trên staging (2026-11-29): cả 3 đều là chi tiết cũ.** KGara hiện trả `TongTienThanhToan` đúng bằng `TienCoThue` của danh sách.

| Phiếu | Tổng phải thu trước → sau | Còn thu trước → sau |
| :--- | :--- | :--- |
| `GR-PDV2611-0024` | 22.685.400 → 28.517.400 | 973.000 → 6.805.000 |
| `GR-PDV2611-0007` | 69.766.000 → 57.266.000 (bằng đúng số ERP đã thu) | 12.500.000 → 0, sổ nợ chuyển đã tất toán |
| `GN-PDV2611-0019` | 0 → 540.000 | 0 → 540.000 |

Quy tắc giữ nguyên (`TongTienThanhToan` + cảnh báo). Cách xử lý cảnh báo là **đồng bộ lại chi tiết**. Không tự lấy `TienCoThue` vì khi có chiết khấu đó là số trước chiết khấu. Trước đây em đề xuất giữ 0 cho `GN-PDV2611-0019`; đề xuất đó **sai**.

### 2.2 Đã thu, còn thu

| Khoản | Quy tắc V2 | Cảnh báo | Số đổi |
| :--- | :--- | :--- | :--- |
| Đã thu | Tổng cấn trừ thu (RECEIPT) trên ERP. Không đọc số đã thu của KGara | | 0 phiếu sau khi tạo cấn trừ đầu kỳ (2.0.12) |
| Còn thu | **Chỉ phiếu hoàn thành:** max(0, tổng phải thu − đã thu); trạng thái khác để trống (anh chốt phương án A, 2026-11-29). Áp cho cả còn thu từng bên, bộ lọc tiến độ thu, dòng tổng và tab Tổng quan | | Báo giá, đang làm, đã hủy chuyển sang trống |
| Thu dư (mới) | max(0, đã thu − tổng phải thu) | Hiện: **28 phiếu, 224.454.056** | Cột mới |

- **Phiếu cũ (Q5, chốt):** phiếu đã ghi nhận thanh toán trên KGara mà ERP chưa có cấn trừ thu được tạo cấn trừ **một lần**, ghi chú "Đã ghi nhận thanh toán trên KGara", mã `KGARA_OPENING_PAYMENT`. Chỉ áp cho phiếu phát sinh trước 01/07/2026. Không áp cho phiếu mới. Không tạo phiếu thu chi, không vào quỹ. Không thêm cột `source_paid_amount`.
- **Nghi thu trùng** (`SUSPECT_DUPLICATE_RECEIPT`): cùng phiếu có khoản nhập tay và khoản cấn trừ ngân hàng **bằng số tiền**: 8 phiếu, 95.375.410; 5 phiếu trong đó đang thu dư. Ví dụ `GR-PDV2606-0007` và `GR-PDV2606-0018`: đã thu đúng gấp đôi. Em **không tự trừ**. Kế toán cần xác nhận.

#### Đã thu theo người trả (drawer, anh chốt 2026-11-29)

| Khoản | Quy tắc V2 |
| :--- | :--- |
| Phải thu từng bên | Khách: `customer_receivable_amount`; bảo hiểm: `insurer_receivable_amount` (mục 2.1). Chưa có chi tiết thì để trống |
| Đã thu từng bên | Tổng cấn trừ thu theo `payer_type` đã ghi: `BH` là bảo hiểm, giá trị khác tính cho khách. Không dò chữ trong tên hay ghi chú, không tự bù giữa hai bên |
| Còn thu, thu dư từng bên | max(0, phải thu − đã thu) và chiều ngược lại; phải thu trống thì để trống |
| Kiểm tra người trả (`checkPayer`) | Phần khách + bảo hiểm khớp tổng, một bên thu vượt, tổng đã thu không vượt tổng phải thu. Chỉ hiện ở drawer, không đưa vào `dataWarnings` của danh sách |

Đo 2026-11-29 (`erp_greenway_staging`, chỉ đọc, phiếu còn hiệu lực): 57 phiếu có phần bảo hiểm và đã có thu. **10 phiếu** bật `checkPayer` (anh chốt 2026-11-29: loại phiếu `SPLIT_MISMATCH`, 4 phiếu). Cách dò chữ của V1 chỉ nhận ra 7/36 dòng đã ghi bảo hiểm trả.

### 2.3 Doanh thu, chi phí, lãi (đã chốt)

| Khoản | Quy tắc V2 | Khi mâu thuẫn |
| :--- | :--- | :--- |
| Ghi nhận khi nào | **Chỉ phiếu hoàn thành.** Phiếu khác không có doanh thu, chi phí, lãi (để trống) | |
| Doanh thu thuần | `LG.doanh_thu − TK521` (trước thuế). **Chiết khấu ghi giảm doanh thu.** Khớp `KG.TongTienHang` ở 551/557. Không có lãi gộp thì lấy `KG.TongTienHang` | 6 phiếu lệch: giữ số sổ, cảnh báo `REVENUE_MISMATCH` |
| Chi phí | `LG.chi_phi − TK521`. **Chiết khấu không phải chi phí.** Không có chi phí thì là 0 | `chi_phi` khác tổng bút toán: 5 phiếu, `COST_MISMATCH` |
| Lãi | **Luôn có** với phiếu hoàn thành: doanh thu − chi phí | |
| Biên lãi | Lãi / doanh thu; doanh thu 0 thì để trống | |

**Chi phí bắt buộc khi có hàng.** Phiếu chỉ có công thì chi phí 0 là hợp lệ, không cảnh báo (235 phiếu hoàn thành không có dòng phụ tùng, 97 phiếu trong đó chi phí 0). Cảnh báo `COST_MISSING` khi phiếu hoàn thành thỏa cả ba:
1. có dòng phụ tùng (`PT`) thành tiền > 0;
2. không có bút toán chi phí hàng (TK 1541 xuất kho, TK 1542 thuê ngoài);
3. không có giá vốn nhập tay trên ERP.

Kết quả: **18 phiếu**, tổng phải thu 49.503.828 (15 phiếu chi phí 0, 3 phiếu chỉ có hoa hồng). Lãi vẫn tính và hiển thị. Còn 114 phiếu đã có chi phí hàng nhưng một số dòng chưa khớp được giá vốn; không cảnh báo vì việc khớp theo tên không đủ tin cậy.

Số đổi so với V2 hiện tại: 189 phiếu chưa hoàn thành hoặc đã hủy (75 báo giá, 26 đang làm, 88 đã hủy) bỏ doanh thu và lãi (2,19 tỷ); 61 phiếu giảm đồng thời doanh thu và chi phí 77.042.506, lãi giữ nguyên. Dòng tổng luôn thỏa doanh thu − chi phí = lãi.

> **Bổ sung 2026-11-30** (plan `garage-kgara-commission`, task 2.4.1). Các số đo ở mục 2.3, 2.4 và 3 là số trước thay đổi này.
> - Phiếu hoàn thành: chi phí = `LG.chi_phi − TK521 + HH chung` (`TienFeedback`); lãi trừ HH chung; doanh thu không đổi. Cột `kgara_commission_amount` lưu HH chung.
> - **Tạm, chờ kế toán**: phải trả = chi phí − HH chung (áp cả còn trả, chi dư, cột "Tổng phải trả", công nợ phải trả, sổ nợ). Chi phí đã sửa đè thì phải trả bằng đúng số sửa đè.
> - **Tạm**: phần khách, bảo hiểm giữ đúng số KGara. Khi KH + BH + HH chung = tổng thì HH chung là dòng riêng "chưa phân bên" (`unassignedCommissionAmount`), không cảnh báo `SPLIT_MISMATCH`.
> - Cơ cấu chi phí có thêm phần `generalCommission`, không rơi vào `unreconciled`.
> - Đã trả = phiếu chi PAYMENT + HH môi giới, giám định viên đã trả mà không có dòng cấn trừ (phiếu 6.1, 6.2; khoản trả ngoài), tối đa bằng phần hoa hồng còn lại. Chi phí đã sửa đè thì không cộng.
> - **Chi vượt phần NCC** (D15): phiếu có dòng hoa hồng trên sổ nợ thì đã trả trừ phần tiền chi thường quá phần NCC (`supplierExcessAmount`); không tính vào còn trả, chi dư. `cashBalance` vẫn trừ đủ tiền thực chi; cảnh báo `SUSPECT_PAYMENT_EQUALS_RECEIVABLE` vẫn xét cả khoản này.
> - Cảnh báo mới (lưu, chỉ phiếu hoàn thành): `COMMISSION_DUPLICATE` (HH chung bằng HH giám định viên hoặc môi giới), `COMMISSION_LEDGER_MISMATCH` (TK 1543 khác GĐV + môi giới; chỉ khi có bút toán). Thêm 2026-12-01: `SUPPORT_PENDING` (hoàn thành từ 01/07/2026 có HH chung: xưởng hỗ trợ khách, khách không trả nhưng hóa đơn đã gồm; không đổi số).

#### Cơ cấu chi phí và báo cáo lãi gộp (task 2.2.4)

- Cơ cấu chi phí tách theo bút toán: 1541 phụ tùng, 1542 thuê ngoài, 1543 hoa hồng, tài khoản khác là "khác"; 521 là chiết khấu, không phải chi phí. Phần `unreconciled` = chi phí phiếu − tổng bút toán chi phí (5 phiếu `COST_MISMATCH`, tổng −4.999.999). Chỉ có khi phiếu đã ghi nhận chi phí.
- Báo cáo lãi gộp V2: dòng có vụ việc lấy số V2 đã lưu; dòng không còn vụ việc lấy số sổ trừ TK521.
- Đo 2026-11-29 (`erp_greenway_staging`): 557/557 dòng khớp danh sách; doanh thu 5.110.781.408, chi phí 2.917.312.142, lãi 2.193.469.266.
- **Chốt (anh, 2026-11-29): bỏ** "lãi gộp có thuế" và "lãi dự kiến" của V1. V2 chỉ có một số lãi.

### 2.4 Phải trả

| Khoản | Quy tắc V2 | Số đổi |
| :--- | :--- | :--- |
| Đã chi | Tổng phiếu chi (PAYMENT) | 0 phiếu |
| Còn trả | max(0, chi phí − đã chi); phiếu chưa hoàn thành để trống | **53 phiếu: 2.364.764.655 → 2.305.347.074** (bỏ TK521) |
| Chi dư (mới) | max(0, đã chi − chi phí) | Hiện 14 phiếu, 69.477.760 (đo theo chi phí cũ; sẽ tăng nếu phiếu có TK521 đã chi cả phần chiết khấu) |

- `SUSPECT_PAYMENT_EQUALS_RECEIVABLE`: 6 phiếu chi dư có phiếu chi **bằng đúng tổng phải thu**, nghi nhập nhầm số.
- **Hệ quả cần biết:** module công nợ garage vẫn tính phải trả theo chi phí cũ (còn gồm TK521), nên sẽ lệch tab này. Sửa công nợ **ngoài phạm vi** đợt này, em ghi vào việc đợt sau.

### 2.5 Tuổi nợ

Số ngày từ ngày hoàn thành (giờ Việt Nam) đến hôm nay, chỉ khi phiếu hoàn thành và còn thu > 0; còn lại để trống. KGara không có ngày đến hạn, nên đây là **tuổi nợ**, không phải số ngày quá hạn. Cả 579 phiếu hoàn thành trong DB đều có ngày hoàn thành (`no_completed_at = 0`).

### 2.6 Hạng mục

- Thành tiền trước và sau thuế: lấy field dòng KGara. Tổng `TienChuaThue` dòng khớp đầu phiếu ở 748/755; 7 phiếu lệch đều đã hủy, không gắn cảnh báo.
- Không so tổng dòng sau thuế với đầu phiếu: nhiều phiếu chỉ tính VAT ở đầu phiếu.
- **Ngoại lệ so với AC-10:** giá vốn từng dòng (`TongVon`, `CostAllocationType`) do **ERP tự phân bổ** bằng cách khớp tên với bút toán xuất kho. V2 đọc kết quả này, chưa tự phân bổ.
- Tổng giá vốn dòng **không** dùng làm chi phí phiếu: còn chi phí thuê ngoài, hoa hồng và phần chưa phân bổ được.

#### Hiển thị trên báo giá ở drawer (task 3.3.2, anh chốt 2026-11-30)

- Bảng phụ tùng: hiện giá vốn từng dòng và tổng vốn. **Không** có dòng "lãi gộp phụ tùng" và biên lãi: 138/344 phiếu hoàn thành có phụ tùng thiếu giá vốn dòng nên số này cao hơn thật (`erp_greenway_staging`, chỉ đọc, 2026-11-30).
- Bỏ khối "Giá vốn & gia công ngoài" (số KGara). Chi phí chỉ xem ở khối cơ cấu theo sổ (mục 2.3), kèm lãi gộp của cả phiếu khi hoàn thành.
- Tổng kết hiện thẳng số báo giá: `TienChuaThue` (trước chiết khấu), `TienChietKhau`, `TongTienHang` (sau chiết khấu). Phải thu và VAT lấy cột V2 đang lưu (mục 2.1). Tổng hoa hồng là tổng các khoản ghi trên báo giá, không phải bút toán 1543.
- "BH duyệt" hiện đúng số đang lưu, không lấy thành tiền thay.
- Đầu công ty lấy từ Hồ sơ công ty.

#### Hiển thị ở tab Tài chính của drawer (task 3.3.3)

Không có định nghĩa tiền mới. Số tổng lấy nguyên từ `GET :id/financial-summary`; giá trị chưa ghi nhận hiện "—".

- Cột "% tổng" = số tiền của dòng chia tổng phải thu (phía thu) hoặc tổng chi phí (phía chi); không có tổng thì "—".
- Hóa đơn liên kết chỉ để tham chiếu, không cộng vào đã thu, đã chi.
- Nhãn "BH trả" chỉ theo `payerType` đã ghi trên khoản thu, không đoán từ tên đối tác hay tên bên mua.

#### Hiển thị ở cột phải của drawer (task 3.3.5)

- Khối "Hiệu quả kinh doanh" lấy nguyên số từ `GET :id/gross-profit`, web không tự tính, không có đường lùi sang `rawData` như V1.
- Doanh thu, chi phí, lãi đều null (phiếu chưa hoàn thành) thì chỉ ghi lý do, không hiện số 0.
- Phần chi phí bằng 0 thì ẩn dòng; chênh lệch so với sổ khác 0 thì hiện.
- Dòng chiết khấu TK521 chỉ để giải thích: đã trừ khỏi doanh thu, không trừ lần nữa. Không có lãi gộp có thuế, lãi dự kiến.

### 2.7 Phiếu nhập tay

Dùng chung định nghĩa: doanh thu là tổng dòng trước thuế, chi phí là tổng giá vốn dòng, và chỉ ghi nhận khi hoàn thành. Hiện chưa có phiếu nào để đo.

### 2.8 Đo lại bằng code quy tắc (2026-11-29, sau 2.0.11 và 2.0.12, chỉ đọc, 768 phiếu)

| Khoản | Đang lưu → quy tắc mới | Số phiếu đổi |
| :--- | :--- | --: |
| Tổng phải thu, phải thu KH/BH, đã thu | không đổi | 0 |
| VAT | 213.441.120 → 274.218.500 | 94 |
| Doanh thu | 7.371.865.480 → 5.110.781.408 | 158 |
| Chi phí | 2.994.354.648 → 2.917.312.142 | 61 |
| Lãi | 4.377.510.832 → 2.193.469.266 | 97 |
| Còn trả (tính lúc đọc) | 2.305.347.074 | |
| Thu dư (mới) | 223.704.056 | 27 |
| Chi dư (mới, chỉ phiếu hoàn thành) | 71.960.685 | 21 |

Cảnh báo lưu: `NO_DETAIL` 13 và `HEADER_STALE` 2 (đều ở phiếu KGara đã xóa), `SPLIT_MISMATCH` 20, `COST_MISSING` 18 (17 phiếu còn hiệu lực), `COST_MISMATCH` 5, `REVENUE_MISMATCH` 0. Số ở bảng này thay cho số đo trước đồng bộ ở mục 1–3.

### 2.9 Tab Khách hàng (task 2.2.7, anh chốt 2026-11-29)

| Khoản | Quy tắc V2 |
| :--- | :--- |
| Định danh khách | **(tài khoản KGara, mã khách)** của phiếu đang mở. Phiếu không có mã khách thì không gộp với phiếu nào |
| Bảng phiếu | Mọi phiếu của khách: mọi trạng thái, mọi ngày, kể cả phiếu bị loại khỏi công nợ hoặc báo cáo (giao diện gắn nhãn). Số từng dòng và dòng tổng dùng cùng truy vấn với danh sách chính |
| Phạm vi thẻ và tuổi nợ | Phiếu **hoàn thành**, mọi thời gian, **không** bị loại khỏi công nợ và báo cáo. Vì vậy tổng của bảng có thể lớn hơn thẻ |
| Tổng phải thu, đã thu, còn nợ | Tổng theo phạm vi thẻ, dùng quy tắc 2.1 và 2.2 |
| Tỷ lệ thu hồi | (tổng phải thu − còn nợ) / tổng phải thu, một chữ số thập phân; tổng phải thu bằng 0 thì để trống. Thu dư không làm tỷ lệ vượt 100% |
| Tuổi nợ | Quy tắc 2.5; còn nợ chia nhóm 0–30, 31–60, 61–90, trên 90 ngày. Phiếu thiếu ngày hoàn thành vào nhóm "không rõ tuổi" để các nhóm cộng lại bằng còn nợ. Nhóm chỉ ghi khoảng ngày, không gọi là quá hạn |
| Quyền | GARAGE READ như các tab khác của drawer (V1 yêu cầu GARAGE_DEBTS READ) |

- Không áp mốc 01/07/2026, nên số có thể khác trang công nợ V2 (bắt đầu từ mốc đó).
- **Lỗi của V1:** V1 gộp khách chỉ theo mã. Đo 2026-11-29 (`erp_greenway_staging`, chỉ đọc, 735 phiếu còn hiệu lực): MAIN và OJ trùng **40 mã khách, cả 40 mã đứng tên hai khách khác nhau**. Trong cùng một tài khoản không mã nào mang hai tên.

### 2.10 Định danh khách trong mọi phân hệ garage V2 (anh chốt 2026-11-29)

- Cùng mã khách nhưng khác tài khoản KGara là **hai khách khác nhau**. Mọi phép gộp, lọc, bấm sang chi tiết dùng cặp (tài khoản, mã). Phiếu không có mã không gộp với nhau.
- Không sửa mã lưu trong DB. Giao diện hiện mã gốc kèm nhãn tài khoản cho **mọi** khách, kể cả MAIN (Phase 3). Excel (2.4.2) có cột tài khoản riêng.
- Task 2.2.8: top 5 khách của phân tích công nợ và drawer mốc thời gian đã gộp theo cặp này.

#### Đối chiếu công nợ V2 (2026-11-29, `erp_greenway_staging`, chỉ đọc, hoàn thành từ 01/07/2026, không bị loại)

| Phía | Phân tích công nợ | Sổ nợ | Danh sách phiếu V2 |
| :--- | ---: | ---: | ---: |
| Còn phải thu | 742.698.650 | 742.698.650 | 742.698.650 (47 phiếu còn nợ; so từng phiếu với sổ nợ lệch 0) |
| Còn phải trả | 804.606.625 | 804.606.625 | 773.067.725 |

Phải trả lệch 31.538.900 ở 25 phiếu: chi phí gốc trong sổ nợ bằng chi phí V2 cộng chiết khấu TK521, trái Q6.

**Đã sửa code (task 2.2.9, anh duyệt), chưa ghi DB.** Sổ nợ tính chi phí bằng `resolveLegacyCaseCost` (cùng lãi gộp và quy tắc với danh sách; phiếu sửa đè chi phí hoặc trạng thái lấy số đang lưu). Phân tích công nợ đọc `cases_garage.cost`. Không còn rơi về `kgara_cases.chi_phi`. Chạy thử: 33 phiếu đổi, chỉ dòng phải trả, 0 phân bổ đổi, 0 dòng mới; còn phải trả 804.606.625 → 773.067.725; so từng phiếu với danh sách V2 lệch 0. Trong đó 4 dòng bị hủy (chi phí trên sổ chỉ là TK521), 12 phiếu đã chi vượt chi phí tổng 22.175.925 (chi dư).

### 2.11 Xuất Excel (task 2.4.2, anh chốt 2026-11-29)

| Khoản | Quy tắc V2 |
| :--- | :--- |
| Số có trên bảng V2 | Lấy đúng từ truy vấn danh sách V2. Khoản đang trống thì ô trống. Phải thu là số tổng, không cộng lại từ phần khách và bảo hiểm. Thêm cột Thu dư, Chi dư, Tài khoản KGara |
| Tách chi phí | Theo bút toán như drawer (mục 2.3): phụ tùng 1541, thuê ngoài 1542, hoa hồng 1543, khác, chênh lệch sổ. Các phần cộng lại bằng chi phí. Bỏ cách tách "nhân công / phụ tùng" của V1 |
| Tách doanh thu (sheet lãi lỗ) | Dịch vụ, phụ tùng (`PT`) = tổng thành tiền trước thuế của dòng còn hiệu lực; thêm Chiết khấu (TK521). Chênh lệch = doanh thu − (dịch vụ + phụ tùng − chiết khấu). Không dồn phần thiếu vào dịch vụ |
| Dự thu, dự chi | Giữ như V1: dự thu là phiếu thu dự kiến chưa thu; dự chi là phiếu chi chờ duyệt và đã duyệt, gắn phiếu dịch vụ; phiếu đã hủy không tính. Đọc qua `legacy-source/`. Không cộng vào đã thu, đã chi, lãi |
| Giá vốn dòng | Mục 2.6: đọc số đang lưu, không phân bổ lại khi xuất |
| Top khách trên Dashboard | Gộp theo (tài khoản KGara, mã khách), mục 2.10 |

> **Bổ sung 2026-11-30** (plan `garage-kgara-commission`, task 2.4.4). Phần hoa hồng của chi phí gồm: HH môi giới, HH giám định viên (chỉ tách khi TK 1543 khớp số trên phiếu), HH chưa tách theo sổ, HH chung chưa vào phải trả. Thêm cột "HH chung chưa phân bên": phần khách + bảo hiểm + cột này = phải thu.

Đo 2026-11-29 (`erp_greenway_staging`, chỉ đọc, 578 phiếu hoàn thành): tổng dòng trước thuế bằng doanh thu ở 517 phiếu; 61 phiếu lệch, tổng 77.042.506, bằng tổng chiết khấu ở mục 1 (L3).

## 3. Cảnh báo

| Mã | Nội dung hiển thị | Số phiếu | Cách tính |
| :--- | :--- | --: | :--- |
| `NO_DETAIL` | Chưa tải chi tiết từ KGara | 13 | lưu |
| `HEADER_STALE` | Tổng tiền đầu phiếu không khớp, cần đồng bộ lại | 16, sau đồng bộ thử còn 13 theo tính toán | lưu |
| `SPLIT_MISMATCH` | Phần khách và bảo hiểm không khớp tổng | 20 | lưu |
| `REVENUE_MISMATCH` | Doanh thu trên sổ khác chi tiết phiếu | 6 | lưu |
| `COST_MISMATCH` | Chi phí lãi gộp khác tổng bút toán | 5 | lưu |
| `COST_MISSING` | Có hàng nhưng chưa có chi phí hàng | 18 | lưu |
| `SUSPECT_DUPLICATE_RECEIPT` | Nghi thu trùng | 8 | **khi đọc** |
| `SUSPECT_PAYMENT_EQUALS_RECEIVABLE` | Nghi phiếu chi nhập nhầm số phải thu | 6 | **khi đọc** |
| Thu dư, chi dư | hiển thị số tiền | 28, 14 | **khi đọc** |

Nhóm "lưu" ghi vào `data_warnings` khi chiếu phiếu. Nhóm "khi đọc" phụ thuộc phiếu thu chi nên phải tính lúc truy vấn (lý do ở mục 4).

> **Bổ sung 2026-12-02** (plan `cases-garage-voucher-warnings`). Thêm 4 cảnh báo **khi đọc** theo phiếu thu chi V2 (`cashflow_vouchers_garage`), sau khi nạp bù phiếu V1 theo đúng thực tế. Bỏ phiếu xóa mềm; "thu chi thực" = trạng thái khác `EXPECTED`, `CANCELLED`; sai số 1 đồng. Hàm thuần `erp-api/src/v2/modules/cases-garage/rules/case-voucher-warning.rules.ts`, SQL lọc cùng quy tắc ở `helpers/case-voucher-warning.sql.ts`. Hiện ở cột Cảnh báo (lọc được) và badge từng phiếu trong drawer. Không sửa dữ liệu.
>
> | Mã | Nội dung | Production 2026-12-02 | Badge trên phiếu |
> | :--- | :--- | --: | :--- |
> | `SUSPECT_VOUCHER_DUPLICATE` | ≥ 2 phiếu thực cùng loại, số tiền, ngày | 1 | các phiếu trong nhóm trùng |
> | `SUSPECT_VOUCHER_PAYMENT_EQUALS_RECEIVABLE` | phiếu chi thực > 0 bằng tổng phải thu | 5 | phiếu chi đó |
> | `SUSPECT_VOUCHER_RECEIPT_OVER` | tổng phiếu thu thực > tổng phải thu (mọi trạng thái phiếu DV) | 29 | mọi phiếu thu thực |
> | `SUSPECT_VOUCHER_ON_CANCELLED_CASE` | phiếu DV đã hủy còn phiếu chưa hủy (kể cả dự thu) | 1 | các phiếu chưa hủy |
>
> Hai mã cũ `SUSPECT_DUPLICATE_RECEIPT`, `SUSPECT_PAYMENT_EQUALS_RECEIVABLE` vẫn tính trên cấn trừ.

## 4. AC-13: hai tab bằng nhau

- **Hiện tại chưa lệch** (đã thu 3.083.408.327 ở cả hai cách tính).
- **Nhưng sẽ lệch:** đọc code thì thêm, sửa, xóa cấn trừ (`kgara-case-financial.controller.ts`) và phiếu thu chi (`garage-cashflow-transaction.service.ts`) chỉ cập nhật **sổ nợ**, không chiếu lại `cases_garage`. Danh sách tính đã thu trực tiếp từ cấn trừ, còn tab Tổng quan cộng cột đang lưu, nên lệch cho đến lần đồng bộ sau. Đường ghi của `debts-flow-garage` em thấy cũng chỉ gọi projector của chính nó.
- **Đề xuất:** hai tab dùng chung một biểu thức tính đã thu, còn thu lúc đọc. Không thêm móc nối vào code ghi của V1.
- Doanh thu, chi phí, lãi: hai tab đọc cùng cột do quy tắc V2 ghi.

## 5. Nguồn V2 được đọc

| Nguồn | Loại |
| :--- | :--- |
| Payload KGara (`raw_data`, khóa gốc KGara) | nguồn gốc, nhưng đã bị gộp danh sách đè chi tiết |
| `kgara_gross_profit` (`doanh_thu`, `chi_phi`, `journal_items`) | báo cáo và bút toán đồng bộ từ KGara |
| `kgara_case_settlements` | chứng từ thu chi |
| `TongVon`, `CostAllocationType` trên dòng | **ngoại lệ:** ERP (V1) tính |

Không dùng các cột V1 đã tính sẵn của `kgara_cases` (`tien_co_thue`, `tien_da_thanh_toan`, `tien_con_phai_thanh_toan`, `doanh_thu`, `chi_phi`, `loi_nhuan`) và `raw_data.costBreakdown`.

## 6. So với V1

V2 hiện tại đang chép số hoặc chép quy tắc của V1, nên cột "số đổi" ở mục 2 cũng là mức đổi so với **quy tắc V1**. Em **chưa** đo riêng từng cột trên màn hình V1 cho cả 768 phiếu. Việc đó nằm ở báo cáo lệch V1 (task 4.1.2).

| Khoản | Khác V1 do |
| :--- | :--- |
| Tổng phải thu | 1 phiếu (`GN-PDV2611-0019`, đã đo ở lần đối chiếu trước) |
| VAT | L2 |
| Doanh thu, chi phí, lãi | L1, L3 |
| Còn trả | L1, L3. Riêng dòng tổng: V2 cộng các dòng đang lọc (phương án A đã chốt) |
| Có VAT | đổi định nghĩa và tên (L4) |
| Thu dư, chi dư, cảnh báo | V1 không có |

## 7. Quyết định

| # | Nội dung | Kết quả |
| :-- | :--- | :--- |
| Q1 | Phiếu chưa hoàn thành | **Chốt:** không có doanh thu, chi phí, lãi |
| Q2 | Thiếu chi phí | **Chốt:** lãi luôn có; chỉ công thì không cần chi phí; có hàng thì phải có chi phí (cảnh báo) |
| Q3 | Đầu phiếu cũ | **Chốt và đã thử 3 phiếu:** chi tiết cũ, đồng bộ lại là đúng |
| Q4 | "Có VAT" | **Chốt** |
| Q5 | Phiếu cũ đã ghi nhận thanh toán trên KGara | **Chốt:** ghi nhận đã thu bằng cấn trừ trên ERP kèm ghi chú; không áp dụng cho phiếu mới |
| Q6 | Chiết khấu TK521 | **Chốt:** ghi giảm doanh thu, không ghi vào chi phí |
