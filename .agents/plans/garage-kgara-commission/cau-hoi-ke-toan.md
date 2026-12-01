# Nhờ kế toán xác nhận: hoa hồng theo phiếu dịch vụ garage

ERP sắp tính hoa hồng lấy từ KGara theo từng phiếu dịch vụ. Trước khi dùng trên số liệu thật, nhờ anh/chị trả lời câu 1 và câu 2. Mục 3 chỉ để báo trước.

> Số liệu trong tờ này lấy từ **hệ thống thử nghiệm** (bản chép dữ liệu để thử). Anh/chị đối chiếu lại với chứng từ thật.

## 1. Hai phiếu chi có phải là hoa hồng môi giới của phiếu dịch vụ không?

Hai phiếu chi dưới đây đang ghi nội dung **"5. HH Bán hàng"** (khoản chốt theo tháng). Theo thông tin hiện có, đây là hoa hồng môi giới của riêng một phiếu dịch vụ, nên đề xuất đổi sang nội dung mới **"6.1. HH môi giới"**.

| Phiếu chi | Số tiền (đồng) | Phiếu dịch vụ | Biển số | Hoa hồng môi giới trên KGara | Người môi giới trên KGara |
|---|---|---|---|---|---|
| PC-GARA-261103-335 | 21.875.000 | GR-PDV2610-0001 | 3UR-3168658 | 21.875.000 | Quản trị hệ thống |
| PC-GARA-261125-699 | 2.375.800 | GR-PDV2611-0022 | 62A13245 | 2.375.800 | Khánh Trọng |

**Anh/chị trả lời cho từng phiếu:**
- [ ] Đúng, đổi sang "6.1. HH môi giới".
- [ ] Không đúng. Khoản này là: ______________________

**Nếu đổi:** số tiền, ngày chi và quỹ không đổi. Phiếu chi sẽ được trừ vào hoa hồng môi giới của đúng phiếu dịch vụ đó.

Với PC-GARA-261103-335, người môi giới trên KGara ghi là "Quản trị hệ thống". Nhờ anh/chị cho biết người thực nhận: ______________________

## 2. "Chi phí hoa hồng" trên bản in KGara (ERP gọi là "HH chung")

**Ví dụ, phiếu GR-PDV2610-0004 (biển số 61K21074, xe làm bảo hiểm):**

| Khoản | Số tiền (đồng) |
|---|---|
| Tổng tiền phiếu | 88.884.000 |
| Phần ERP đang ghi cho bảo hiểm trả | 79.582.000 |
| Chi phí hoa hồng trên KGara (HH chung) | 9.302.000 |

Phần chênh giữa hai số đầu đúng bằng 9.302.000.

**Nhờ anh/chị cho biết:**
1. Garage thực thu của phiếu này bao nhiêu tiền? ______________________
2. Khoản 9.302.000 do ai đóng: bảo hiểm, khách, hay không ai đóng? ______________________
3. Garage có phải đưa 9.302.000 cho ai không? Nếu có, cho ai? ______________________
4. Khoản này hạch toán vào tài khoản nào? ______________________
5. Hóa đơn xuất cho khách hoặc bảo hiểm có gồm khoản này không? ______________________
6. Các phiếu khác có khoản này có làm giống vậy không? Nếu khác, khác thế nào? ______________________

**Trong lúc chờ trả lời,** ERP tạm tính như sau:
- Trừ HH chung vào lãi của phiếu.
- Chưa tính khoản này vào công nợ phải trả.
- Phiếu chi "6.3. HH chung" vẫn tạo được, nhưng chưa trừ vào công nợ nào.

Sau khi có câu trả lời, công nợ sẽ được chỉnh theo. Lãi không đổi.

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
| 6.3. HH chung | Chi phí hoa hồng trên bản in KGara |

Chọn nội dung khác thì công nợ hoa hồng của phiếu không giảm.
