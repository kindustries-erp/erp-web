---
name: process-flowchart
description: Vẽ lưu đồ quy trình có ảnh màn hình và từng thao tác bấm (swimlane - làn theo người làm, cột theo giai đoạn; sơ đồ gọn vừa bề ngang, bấm ô mở ảnh lớn đánh số khớp thao tác, bên dưới có diễn giải từng bước, ví dụ và trường hợp hay gặp) thành một file HTML gửi đi được, từ spec JSON, có script chụp, script dựng trang và script tự soát; gửi link web dev theo IP Tailscale. Dùng khi người dùng yêu cầu vẽ lưu đồ, sơ đồ quy trình, flow nghiệp vụ, "lưu đồ kèm hình ảnh", hướng dẫn quy trình có hình, so sánh quy trình hiện tại với đề xuất.
---

# Lưu đồ quy trình có ảnh và thao tác (`process-flowchart`)

Nguồn cho ERP là thư mục này trong `erp-web`; lệnh bên dưới chạy từ `erp/erp-web`. Đầu ra là **một file `index.html`**: ảnh nhúng sẵn, mở không cần mạng, gửi một file là xem được. Một trang chứa được nhiều lưu đồ.

Mỗi lưu đồ là một tab, cả trang cuộn dọc. Từ trên xuống:

1. **Sơ đồ gọn**, tự co vừa bề ngang nên không phải cuộn ngang. Ô chỉ có số, tên bước và một dòng mô tả; hàng "Màn hình" ở đáy cho biết mỗi giai đoạn làm ở đâu. Nút "Cỡ thật" để xem to.
2. **Bấm ô** thì mở khung ảnh lớn: cả màn hình, số trên ảnh khớp thao tác, kết quả, bút toán, nút Trước / Sau.
3. **Diễn giải từng bước**: mỗi bước một thẻ, có ảnh cắt sát đã đánh số, thao tác, kết quả, lý do và ngoại lệ. Điểm rẽ nhánh cũng có thẻ.
4. **Ví dụ và trường hợp hay gặp**: bảng và danh sách, hiện sẵn. Dãy nút dưới đoạn mở đầu nhảy tới từng phần.

5. **Kết quả kiểm tra**, chỉ có khi trang sinh từ E2E: số kiểm tra đạt và từng mục Đạt hoặc Không đạt của đúng lần chạy đó.

Trên điện thoại, thẻ từng bước thay cho sơ đồ.

**ERP, trang sinh từ E2E:** dùng khung `e2e/flow-page.mjs` (skill `../e2e-flow-page/SKILL.md`). Khung đó gọi lại các script ở đây: vừa chạy kiểm thử vừa chụp, tự viết spec, dựng, soát và in link Tailscale, nên không phải làm tay bước 3 đến 6. Quy tắc nội dung và cách bố cục vẫn theo skill này.

## 1. Nguyên tắc

1. **Mỗi bước do người làm có ảnh và thao tác.** Thao tác là câu lệnh ngắn, đủ để làm theo: mở màn hình nào, bấm nút gì, nhập gì. Tên nút, tên tab ghi đúng như trên màn hình. Script báo lỗi khi thiếu.
2. **Số trên ảnh khớp với số thao tác.** Vị trí lấy lúc chụp bằng `capture.mjs`, không ước lượng bằng tay.
3. **Ảnh cắt sát vùng thao tác.** Vùng cắt 460 đến 800px thì đọc được chữ trong thẻ. Hai chỗ bấm ở xa nhau thì chụp hai ảnh, đừng cắt rộng.
4. **Bước hệ thống tự làm** ghi bút toán (`entries`) hoặc kết quả (`result`), kèm ảnh chứng minh nếu có màn hình.
5. **Vẽ đúng thực tế trước, đề xuất sau.** Chỉ ghi điều đã đọc trong code hoặc đã thấy chạy. Chỗ chưa kiểm thì không vẽ, hoặc nói rõ.
6. **Làn là người làm, không phải màn hình.** Việc tự động gom vào làn `auto: true`. Tên màn hình ghi ở `phases[].tools`.
7. **Không vẽ tay SVG, không chép HTML.** Muốn đổi giao diện thì sửa `page.css`, `page.js` hoặc `build-flowchart.mjs`.
8. **Dữ liệu nội bộ để ở máy.** Gửi xem bằng link IP Tailscale (bước 6). Không đẩy lưu đồ hay ảnh hệ thống lên dịch vụ ngoài, kể cả trang artifact, khi người dùng chưa yêu cầu đích danh. Không dùng ảnh có dữ liệu khách hàng thật: khung ảnh lớn hiện **cả màn hình**, nên phần ngoài vùng cắt cũng phải sạch.
9. Chữ theo skill `humanize-writing`: câu ngắn, không có tên bảng, tên cột, mã trạng thái, mã task.

## 2. Quy trình

### Bước 1. Chốt phạm vi

Xác định: vẽ quy trình nào, bắt đầu và kết thúc ở đâu, hiện tại hay đề xuất, ai xem. Yêu cầu đã đủ rõ thì làm luôn. Quá 8 cột (chữ trong sơ đồ sẽ nhỏ trên laptop) hoặc hai đối tượng khác nhau (mua vào, bán ra) thì tách thành nhiều lưu đồ trong cùng một trang.

### Bước 2. Lấy sự thật và liệt kê thao tác

Đọc code, skill module hoặc tài liệu, rồi lập bảng nháp. Mỗi dòng là một ô:

| Giai đoạn | Ai làm | Thao tác theo thứ tự, mỗi thao tác một nút hoặc một ô nhập | Kết quả | Hệ thống tự làm gì theo | Rẽ nhánh khi nào | Nguồn đã đọc |
|---|---|---|---|---|---|---|

Dòng nào không điền được "Nguồn đã đọc" thì chưa được vẽ như sự thật. Có hạch toán thì lấy một ví dụ số nhỏ, dễ nhẩm, đi xuyên suốt cả ảnh lẫn chữ.

Một ô có tối đa 7 thao tác và 3 ảnh. Nhiều hơn thì tách thành hai ô.

### Bước 3. Chụp từng thao tác

Viết kịch bản Playwright (ERP: dựa vào `erp/erp-web/e2e/*.e2e.mjs` đang có), đi qua giao diện thật và gọi `captureStep` ngay **trước** khi bấm:

```js
import { captureStep, newSharpPage } from "../.agents/skills/process-flowchart/scripts/capture.mjs";   // kịch bản nằm ở e2e/
const page = await newSharpPage(browser, loggedInPage);        // ảnh nét gấp đôi, dùng lại phiên đăng nhập
await captureStep(page, `${OUT}/04-chon-hoa-don.png`, [radio, nutXem], { show: [nhanPhuHop] });
await radio.click();
```

- Tham số thứ ba là chỗ bấm theo đúng thứ tự thao tác, `null` cho thao tác không có chỗ bấm. Để `[]` với ảnh chỉ để xem (bút toán).
- `show`: phần cần thấy thêm. `hover`: rê chuột để hiện nút ẩn. `keepToast: true`: giữ thông báo nổi.
- Hàm ghi `<ảnh>.png` và `<ảnh>.png.json` (vị trí số, vùng cắt). Giữ hai file đi cùng nhau.
- Có dòng `LƯU Ý ... vùng cắt rộng` thì tách ảnh hoặc bớt `show`.
- Màn hình có dữ liệu thật: lọc theo mã thử trước khi chụp. Không lọc được thì ẩn các dòng khác và nói rõ trong `detail`.
- Chỉ chụp trên dev hoặc demo, tài khoản thử, dọn dữ liệu sau khi chụp. Hai luồng độc lập thì chạy song song.

Ảnh có sẵn (`erp/erp-web/e2e/.artifacts/*/*.png`) không có file `.json` thì chỉ dùng được cho bước không đánh số, hoặc tự ghi `marks` và `crop` trong spec. **Mở từng ảnh** trước khi dùng, tên file có thể gây hiểu nhầm.

### Bước 4. Viết spec và dựng

Mỗi lưu đồ một file `spec-<tên>.json` (mục 3), bắt đầu từ `examples/spec.example.json`.

```bash
S=.agents/skills/process-flowchart/scripts
node $S/build-page.mjs <thư mục>/index.html <thư mục>/spec-a.json [<thư mục>/spec-b.json] --title "Tên trang"
```

Đường dẫn ảnh trong spec tính từ thư mục của `index.html`. Script dừng và liệt kê lỗi khi: bước do người làm thiếu thao tác hoặc thiếu ảnh, bước tự động thiếu kết quả, số trên ảnh không khớp số thao tác, thiếu file ảnh, chữ quá dài, hai ô cùng chỗ, mũi tên xuyên qua ô khác, ô không có mũi tên, điểm rẽ thiếu nhánh hoặc thiếu nhãn.

Nơi đặt: ERP để ở `erp/erp-web/e2e/.artifacts/<tên>/`, không vào git, web dev mở được tại `http://<host>:<cổng web>/e2e/.artifacts/<tên>/index.html`. Giữ spec cạnh `index.html` để lần sau sửa.

### Bước 5. Soát

```bash
cd <workspace>/erp/erp-web      # nơi có playwright-core
node $S/check-page.mjs <đường dẫn>/index.html [thư mục ảnh]
```

Script kiểm lỗi JavaScript, ảnh hỏng, chữ tràn khỏi ô, ô đè nhau, tên làn lệch hàng, số trên ảnh không có thao tác hoặc lệch khỏi ảnh, sơ đồ bị cuộn ngang ở màn 1440 và 2560px, từng ô có mở đúng bước không, bản điện thoại, rồi xuất ảnh. **Mở và nhìn từng ảnh**, trả lời:

- Chỉ đọc sơ đồ có hiểu quy trình không? Người chưa biết phần mềm đọc thẻ có làm theo được không?
- Số trên ảnh có nằm đúng nút mà thao tác nhắc tới không? Chữ trong ảnh và trong sơ đồ có đọc được không?
- Mũi tên có chồng lên nhau, nhãn có che ô khác không? Mỗi nhánh có đi tới đâu đó không?
- Số tiền trong ảnh, trong bút toán và trong bảng ví dụ có khớp nhau không?
- Ảnh lớn có lộ dữ liệu thật không?

Còn lỗi thì sửa, dựng lại, soát lại từ đầu bước này.

### Bước 6. Gửi

**Bắt buộc, mỗi lần dựng hoặc cập nhật lưu đồ:** gửi link web dev, giữ đúng đường dẫn e2e. Host = biến môi trường `ERP_LINK_HOST` của máy (đặt ngoài repo, ví dụ `127.0.0.1` trên máy cá nhân); chưa đặt thì dùng IP Tailscale để mở được trên điện thoại:

`http://<host>:<cổng web>/e2e/.artifacts/<tên>/index.html`

```bash
cd <workspace>/erp/erp-web
PORT_WEB=$(sed -n 's/^PORT=//p' .env)              # 5171, 5172 hoặc 5173 theo workspace
URL="http://${ERP_LINK_HOST:-$(tailscale ip -4 | head -1)}:$PORT_WEB/e2e/.artifacts/<tên>/index.html"
curl -s "$URL" | grep -o "<title>[^<]*"            # phải ra đúng tên trang
```

- Không chỉ gửi đường dẫn file. Không mở cổng hay server riêng. Đổi host qua `ERP_LINK_HOST` ở máy, không sửa tay trong skill (sync từ Elite sẽ ghi đè skill, không ghi đè biến máy).
- Kiểm bằng tên trang, không chỉ mã 200: sai đường dẫn thì web dev vẫn có thể trả trang chủ của app.
- Web dev chưa chạy thì chạy `bun run dev` trong đúng workspace. `VITE_HOST` trong `.env` phải khớp host của link (`ERP_LINK_HOST` hoặc IP Tailscale), nếu không thì chạy `VITE_HOST=<host> bun run dev`.
- Link chỉ mở được khi web dev còn chạy; host Tailscale cần thiết bị bật Tailscale, host `127.0.0.1` chỉ mở trên chính máy này: báo người dùng điều này.
- Ai trong mạng Tailscale cũng xem được mà không cần đăng nhập, nên ảnh phải sạch dữ liệu thật (mục 1).

Báo người dùng: link Tailscale đặt đầu tin, đường dẫn tuyệt đối của `index.html`, trang gồm những lưu đồ nào, bước nào chưa có ảnh, chỗ nào vẽ theo suy luận.

### Cập nhật khi quy trình đổi

Sửa đúng ô trong spec, chụp lại ảnh của ô đó, chạy lại bước 4 và 5. Không sửa thẳng `index.html`, lần dựng sau sẽ mất.

## 3. Spec

```jsonc
{
  "title": "…", "lead": "một đoạn mở đầu",
  "lanes": [{ "id": "kho", "title": "Kho", "sub": "thủ kho" }, { "id": "sys", "title": "Hệ thống tự làm", "auto": true }],
  "cols": 8,                                  // bỏ trống thì lấy theo ô xa nhất
  "phases": [{ "title": "Nhập kho", "col": 2, "span": 2, "sub": "tùy chọn", "tools": ["Tên màn hình"] }],
  "nodes": [
    { "id": "gr", "col": 2, "lane": "kho", "title": "Nhập kho",     // tiêu đề tối đa 36 ký tự
      "text": "một dòng ngắn hiện trong ô; bỏ trống thì ô hiện result",
      "shots": [                                                       // tối đa 3 ảnh
        { "img": "01-menu.png", "actions": ["Bấm chuột phải vào đơn", "Chọn Nhập kho"] },
        { "img": "02-luu.png", "actions": ["Bấm Lưu"], "caption": "tùy chọn, hiện ở khung ảnh lớn" }
      ],
      "actions": ["thao tác không gắn với ảnh nào, tùy chọn"],
      "result": "Phiếu chuyển sang Chờ hóa đơn",                      // dòng xanh trong thẻ
      "detail": "lý do, ngoại lệ; hiện ở thẻ và khung ảnh lớn",
      "noImg": "lý do không có ảnh, chỉ khi thật sự không chụp được",
      "status": "new | changed | later" },                            // chỉ dùng cho lưu đồ đề xuất
    { "id": "post", "col": 3, "lane": "sys", "kind": "auto", "title": "Ghi sổ",
      "shots": [{ "img": "03-but-toan.png" }],
      "entries": [["Nợ", "156 Hàng tồn", "500.000"], ["Có", "335 Chờ hóa đơn", "500.000"]] },
    { "id": "ok", "col": 4, "lane": "kho", "kind": "decision", "title": "Có hóa đơn?" }
  ],
  "edges": [{
    "from": "gr", "to": "post",
    "fromSide": "r|l|t|b", "toSide": "l|r|t|b",   // mặc định r → l
    "label": "Có", "labelDx": 0, "labelDy": 0,
    "dash": true,                              // quan hệ chờ, tùy chọn, đợt sau
    "warn": true,                              // nhánh lỗi, quay lại (màu đỏ)
    "via": { "lane": "sys", "side": "top|bottom", "shift": 0 },   // đi vòng sát mép trên hoặc dưới của làn
    "fromShift": 0, "toShift": -50             // lệch điểm bám, tối đa khoảng 75 theo bề ngang ô
  }],
  "notes": [{ "at": "gr", "pos": "above|below", "tone": "warn|good", "text": "…", "dx": 0, "dy": 0 }],
  "tables": [{ "title": "…", "head": ["A", "B"], "rows": [["…", "…"]] }],
  "lists": [{ "title": "…", "items": ["…"] }],
  "checks": { "note": "Chạy ngày…, trên môi trường nào", "items": [{ "name": "…", "ok": true }] }   // kết quả E2E, không gõ tay
}
```

Vị trí số và vùng cắt đọc từ `<ảnh>.json`. Ghi đè trong spec khi cần: `"marks": [[x, y, rộng, cao], null]`, `"crop": [x, y, rộng, cao]`, tính bằng px của khung nhìn lúc chụp. Ngoài ra spec nhận `warnLegend`, `goodLegend` để đổi chữ mặc định.

## 4. Mẹo bố cục

- Mũi tên cùng hàng: để mặc định. Xuống làn khác: `fromSide: "b"`, `toSide: "t"`. Rẽ vuông góc một lần: một đầu ngang, một đầu dọc.
- Điểm rẽ nhánh: nhánh chính đi ngang sang phải, nhánh phụ đi dọc sang làn của người phải xử lý.
- Hai ô cách nhau có ô khác chen giữa: dùng `via` để đi vòng.
- Nhãn trên đoạn ngắn giữa hai ô liền nhau: thêm `labelDy: -20` để nhãn nằm phía trên mũi tên.
- Lưu đồ đề xuất: giữ nguyên vị trí các ô không đổi so với lưu đồ hiện tại; đánh `status` cho ô mới và ô đổi; thêm bảng "So với hiện tại" và danh sách câu cần chốt. Ô chưa có màn hình thật thì ghi `noImg`.
- Điểm yếu của quy trình hiện tại: `notes` với `tone: "warn"`. Điểm cải thiện của đề xuất: `tone: "good"`.
- Nhãn mũi tên giữa hai ô liền nhau chỉ có khoảng 45px: dùng "Có", "Không". Nhãn dài thì cho nhánh đi dọc hoặc đi vòng.
- Tên lưu đồ (`title`) cũng là tên tab: viết ngắn, dưới 45 ký tự.
- Bảng nên có ở phần giải thích: ví dụ hạch toán theo từng lúc, và các trường hợp hay gặp kèm cách xử lý.

## 5. Lỗi đã gặp

| Hiện tượng | Cách xử lý |
|---|---|
| Ảnh trong thẻ không đọc được chữ | Vùng cắt quá rộng: tách ảnh, bớt `show`, chụp bằng `newSharpPage` |
| Script báo số không khớp thao tác | Số phần tử của tham số thứ ba lúc chụp phải bằng số `actions` của ảnh đó |
| Script báo mũi tên xuyên qua ô | Đổi `fromSide`/`toSide`, hoặc thêm `via` để đi vòng |
| Hai mũi tên vào cùng một điểm | Thêm `toShift` khoảng 50 cho một mũi tên |
| `captureStep` báo chỗ bấm đang ẩn hoặc bị che | Có nút trùng tên không hiện trên màn hình: chọn lại locator (`.last()`, giới hạn trong khối), thêm `hover` nếu nút chỉ hiện khi rê |
| Chữ trong sơ đồ nhỏ trên laptop | Quá nhiều cột: tách thành hai lưu đồ, tối đa 8 cột mỗi cái |
| Ô chỉ có tiêu đề, đọc sơ đồ không hiểu | Thêm `text` một dòng ngắn |
| Hai chỗ bấm xa nhau trên cùng một ảnh | Dùng ảnh đó hai lần, mỗi lần một `marks` và một `crop` |
| Ảnh đúng tên nhưng sai nội dung | Mở ảnh xem trước khi gắn, không tin tên file |
| Spec cũ chỉ có `img` và `detail` | Trang cũ vẫn mở được. Muốn dựng lại phải chụp lại theo bước 3 và chuyển sang `shots`, `actions` |
| Không thấy `playwright-core` | Chạy `check-page.mjs` từ `erp/erp-web` |
| Người dùng không mở được trên điện thoại | Đã gửi đường dẫn file hoặc link `127.0.0.1` cho người xem ở thiết bị khác: đặt `ERP_LINK_HOST` thành IP Tailscale (bước 6), nhắc bật Tailscale |
