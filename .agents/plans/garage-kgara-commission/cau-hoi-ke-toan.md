# Nhờ kế toán xác nhận: hoa hồng theo phiếu dịch vụ garage

ERP sắp tính hoa hồng lấy từ KGara theo từng phiếu dịch vụ. Mục 1 đã xác nhận, còn một câu hỏi không gấp. Nhờ anh/chị trả lời mục 2. Mục 3 chỉ để báo trước.

> Số liệu trong tờ này lấy từ **hệ thống thử nghiệm** (bản chép dữ liệu để thử). Anh/chị đối chiếu lại với chứng từ thật.

## 1. Hai phiếu chi đã xác nhận là hoa hồng môi giới

Quản lý đã xác nhận (01/12/2026) hai phiếu chi dưới đây là hoa hồng môi giới của đúng phiếu dịch vụ, nên sẽ đổi nội dung từ **"5. HH Bán hàng"** sang **"6.1. HH môi giới"**. Số tiền, ngày chi và quỹ không đổi.

| Phiếu chi | Số tiền (đồng) | Phiếu dịch vụ | Biển số | Người môi giới trên KGara |
|---|---|---|---|---|
| PC-GARA-261103-335 | 21.875.000 | GR-PDV2610-0001 | 3UR-3168658 | Quản trị hệ thống |
| PC-GARA-261125-699 | 2.375.800 | GR-PDV2611-0022 | 62A13245 | Khánh Trọng |

**Còn hỏi (không gấp):** với PC-GARA-261103-335, KGara ghi người môi giới là "Quản trị hệ thống". Người thực nhận là ai? ______________________

## 2. "Chi phí hoa hồng" trên bản in KGara (ERP gọi là "HH chung")

**Đã chốt:** khoản này là **xưởng hỗ trợ khách**. Khách **không trả** khoản này, nhưng hóa đơn xuất cho khách **đã gồm** nó.

Ví dụ phiếu GR-PDV2610-0004 (biển số 61K21074): tổng phiếu 88.884.000 gồm hai hóa đơn ngày 18/11/2026:

| Hóa đơn | Người mua | Tiền | Ghi chú |
|---|---|---|---|
| C26TGA số 2179 | Bảo Việt | 79.582.000 | phần bảo hiểm trả |
| C26TGA số 2178 | khách | 9.302.000 | đúng bằng khoản hỗ trợ; khách không trả |

**Hệ quả hiện nay:** công nợ của khách đang tính dư đúng bằng khoản hỗ trợ. Lãi của phiếu đã trừ khoản này (đúng như bản in KGara).

**Nhờ anh/chị chọn cách xử lý hóa đơn** (hệ thống chưa làm gì cho tới khi có lựa chọn):

| Cách | Làm gì | Lưu ý |
|---|---|---|
| H1 | Giữ hóa đơn. Lập biên bản hỗ trợ khách. Cấn nợ của khách vào chi phí, không có tiền thu | Garage chịu thuế GTGT của khoản này; chi phí có thể không được trừ khi tính thuế TNDN |
| H2 | Coi là giảm giá, xuất hóa đơn điều chỉnh giảm | Phải đủ điều kiện theo quy định hóa đơn hiện hành (Nghị định 254/2026/NĐ-CP thay Nghị định 123/2020 từ 01/07/2026); tổng tiền sẽ khác KGara |

Không nên hủy hóa đơn khi chưa có ý kiến của anh/chị.

Lựa chọn: ☐ H1 ☐ H2 ☐ Cách khác: ______________________

### Các phiếu cần anh/chị dò (hoàn thành từ 01/07/2026)

Số lấy từ hệ thống thử nghiệm, đơn vị đồng. "Ghi thu khách" là các phiếu thu đã nhập cho khách. **Chênh** = Ghi thu khách − Chi lại khách − Tiền hóa đơn khách: dương là ghi thu dư, âm là còn thiếu.

**Nhóm A, KGara có ghi "Chi phí hoa hồng":**

| # | Phiếu | Biển số | Tổng phiếu | Hỗ trợ | HĐ khách: tiền | Ghi thu khách | Chi lại khách | Chênh | Cần xem |
|---|---|---|---:|---:|---|---:|---:|---:|---|
| A1 | GR-PDV2607-0067 | 51P86279 | 2.673.000 | 1.300.000 | 1414: 1.510.200 | 4.458.200 | 0 | +2.948.000 | phiếu thu 2.948.000 ghi "BH thanh toán" |
| A2 | GR-PDV2608-0006 | 67A22892 | 13.316.400 | 1.833.000 | 1445: 4.031.640 | 3.733.000 | 3.733.000 | −4.031.640 | cặp thu chi "cấn trừ hỗ trợ sale" |
| A3 | GR-PDV2608-0017 | 77A18857 | 13.753.800 | 2.000.000 | 1441: 9.413.051 | 9.413.051 | 0 | 0 | khớp; hóa đơn chưa cấn |
| A4 | GR-PDV2608-0026 | 50LD10491 | 7.484.400 | 1.496.880 | 1447: 2.496.880 | 7.484.400 | 0 | +4.987.520 | dư đúng bằng phần bảo hiểm |
| A5 | GR-PDV2609-0051 | 51K15649 | 8.456.400 | 500.000 | 1768: 2.914.920 | 3.784.920 | 0 | +870.000 | |
| A6 | GR-PDV2610-0004 | 61K21074 | 88.884.000 | 9.302.000 | 2178: 9.302.000 | 0 | 0 | −9.302.000 | còn treo đúng khoản hỗ trợ |
| A7 | GR-PDV2610-0056 | 51N10539 | 1.944.000 | 144.000 | 2127: 1.944.000 | 0 | 0 | −1.944.000 | chưa ghi thu |

**Nhóm B, KGara không ghi nhưng phiếu thu có nội dung hỗ trợ hoặc giảm giá:**

| # | Phiếu | Biển số | Tổng phiếu | HĐ khách: tiền | Ghi thu khách | Chi lại khách | Chênh | Cần xem |
|---|---|---|---:|---|---:|---:|---:|---|
| B1 | GR-PDV2607-0014 | 51K68448 | 3.740.850 | 1214: 1.080.000 | 1.691.250 | 0 | +611.250 | phiếu thu "Hỗ trợ khách hàng" |
| B2 | GR-PDV2607-0032 | 51B74907 | 25.612.200 | 1413: 1.793.610 | 4.428.610 | 1.793.610 | +841.390 | phiếu thu 2.635.000 "Giảm giá cho khách"; có thêm một phiếu thu 2.635.000 "Hỗ trợ khách" không gắn phiếu dịch vụ, nghi ghi trùng |

Với mỗi phiếu, nhờ anh/chị ghi: khách thực trả bao nhiêu, phiếu thu nào ghi sai hoặc trùng. ______________________

**Trên hệ thống mới**, phiếu nhóm A có cảnh báo **"Xưởng hỗ trợ khách, chờ xử lý"** để lọc ra khi xử lý. Nhóm B không tự có cảnh báo (KGara không ghi khoản hỗ trợ).

**Trong lúc chờ:**
- **Không chọn** nội dung chi "6.3. HH chung": nội dung này sẽ bỏ, hiện không trừ vào công nợ nào.
- Không lập phiếu thu cho khoản khách không trả.

## 3. Báo trước: file danh sách hoa hồng cần xác nhận

Khi áp dụng trên số liệu thật, anh/chị sẽ nhận một **file Excel**. Mỗi dòng là một khoản hoa hồng (phiếu hoàn thành từ 01/07/2026) mà hệ thống không biết đã trả hay chưa. Hiện chưa cần làm gì.

Khi nhận file, anh/chị chỉ điền cột **"Kết quả"**:

| Chọn | Khi nào |
|---|---|
| CHƯA TRẢ (hoặc để trống) | Chưa trả cho người nhận |
| ĐÃ TRẢ TRONG TIỀN ĐÃ CHI | Đã trả, tiền nằm trong các phiếu chi đã nhập cho phiếu dịch vụ đó |
| ĐÃ TRẢ NGOÀI | Đã trả nhưng không có trong phiếu chi nào của phiếu dịch vụ đó |

Với hai lựa chọn "ĐÃ TRẢ", ghi thêm "Ngày trả" (ngày/tháng/năm). Không sửa, xóa hay thêm cột. Chi tiết nằm ở trang "Hướng dẫn" trong file.

## Từ khi ERP mới được áp dụng

Khi chi hoa hồng theo từng phiếu dịch vụ, anh/chị chọn đúng nội dung và **gắn phiếu dịch vụ**:

| Nội dung chi | Dùng cho |
|---|---|
| 6.1. HH môi giới | Hoa hồng môi giới của phiếu |
| 6.2. HH giám định viên | Hoa hồng giám định viên của phiếu |

Chọn nội dung khác thì công nợ hoa hồng của phiếu không giảm.
