# Chat "Vì sao còn nợ?" đợt 2: Kế Hoạch Triển Khai (erp-api + erp-web)

Chat trả lời đúng theo cách sổ nợ chạy, giao diện là bảng kiểm cho người đối soát, mọi chứng từ bấm mở được.

Track: N/A (module V2 đang làm dở)
Structure: /erp-api-structure + /erp-ui-structure
Consistency Check: đạt
Hướng dẫn: `e2e/.artifacts/debt-diagnosis-guide/HUONG-DAN-VI-SAO-CON-NO.md` (gitignore, chỉ có ở máy chạy)
Plane: KINDU-6191 (story), task con KINDU-6253 → KINDU-6265

## 🔎 Tiền lệ trên Plane
- KINDU-6191 · In Progress · Quyết định: tiếp tục, thêm task con.

## 📝 Spec
- **Mục tiêu**: người đối soát gõ biển số, thấy phiếu nào sai ở bước nào và việc cần làm.
- **Phạm vi**: rule chẩn đoán (API), giao diện chat (web). Không đổi DB, không đổi số công nợ.
- **Ngoài phạm vi**: phiếu thu Chờ duyệt/Đã duyệt, phân bổ thủ công, nguyên nhân sổ nợ lệch tổng phiếu, nút thao tác trực tiếp trong chat.

| AC | Nội dung | Task | Verification |
| :--- | :--- | :--- | :--- |
| AC-1 | Chat chỉ nhận biển số, không gọi AI | 5.1.1, 6.2.1, 6.2.2 | jest `question-subject.rules`, vitest `DebtGroupDrawer`, E2E D2 |
| AC-2 | Phiếu không xuất hóa đơn kết luận theo phiếu thu | 5.2.1, 6.1.1 | jest `diagnosis.rules`, vitest `DebtDiagnosisCaseCard` |
| AC-3 | Phiếu thu Đã thu phải gắn sao kê | 5.2.2, 6.1.1 | jest `diagnosis.rules` |
| AC-4 | Hóa đơn sai hoặc thiếu thì dừng và báo | 5.2.1 | jest `diagnosis.rules`, vitest `DebtDiagnosisCaseCard` |
| AC-5 | Mở phiếu dịch vụ, phiếu thu, hóa đơn, sao kê từ chat | 5.3.1, 6.3.1 | vitest `DebtDiagnosisCaseCard`, E2E D6 |
| AC-6 | Bảng kiểm 3 bước, tóm tắt, thu gọn phiếu đã xong, việc cần làm | 6.3.2, 6.3.3, 6.3.4 | vitest `debtDiagnosis.rule`, `DebtDiagnosisChat`, E2E D6 |

## 📋 Task Breakdown
- [x] 5.1.1 API: chỉ nhận biển số, bỏ AI (KINDU-6253)
- [x] 5.2.1 API: phiếu không xuất hóa đơn theo phiếu thu (KINDU-6254)
- [x] 5.2.2 API: phiếu thu Đã thu phải gắn sao kê (KINDU-6255)
- [x] 5.3.1 API: nguồn hóa đơn V1/V2 (KINDU-6256)
- [x] 6.1.1 Web: kiểu, rule, nhãn VI/EN (KINDU-6257)
- [x] 6.2.1 Web: ô nhập và lời chào chỉ nói biển số (KINDU-6258)
- [x] 6.2.2 Web: nút trong drawer chỉ hiện khi xem theo xe (KINDU-6259)
- [x] 6.3.1 Web: link mở chứng từ (KINDU-6260)
- [x] 6.3.2 Web: thẻ phiếu dạng bảng kiểm 3 bước (KINDU-6261)
- [x] 6.3.3 Web: dòng tóm tắt, thu gọn phiếu đã xong (KINDU-6262)
- [x] 6.3.4 Web: dòng Việc cần làm (KINDU-6263)
- [x] 7.1.1 QC: quét lại 233 phiếu (chỉ đọc), E2E 6/6 PASS (KINDU-6264)
- [x] 7.2.1 QC: hướng dẫn có hình, cập nhật skill module (KINDU-6265)

Việc phát sinh: `V2FloatingChat` không đóng bằng Escape khi có drawer hoặc modal mở phía trên (làm trong 6.3.1).

## ⏸️ Session Checkpoint (2026-12-25)
- **Active Task**: None, code xong, chưa commit.
- **Việc chưa xong**: chạy `/sync-agents` ở nơi có `sync-agents.sh` (không có trong checkout này) để dựng lại bản đồ module; commit và push khi anh yêu cầu.
