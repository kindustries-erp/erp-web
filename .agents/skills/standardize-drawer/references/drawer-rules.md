# 📋 Drawer Standards

> 🚀 **V2 ARCHITECTURE NOTICE**: Đối với các màn hình hoặc module xây dựng trên kiến trúc ERP Web V2 (`src/v2/`), sử dụng **`<V2StandardDrawer>`** từ `@/v2/shared/components/organisms/v2-standard-drawer` (kèm `<V2TabBar>`, `<DrawerSection>`, `<DrawerField>`, `<DrawerRow>`, `<DrawerAuditTimeline>`). Xem chi tiết tại tài liệu V2:
> 👉 [`v2-drawer.md`](v2-drawer.md)

> ⚡ **FAST-TRACK (PlopJS Generator)**: Để sinh nhanh component Drawer chuẩn (`1-column`, `2-columns`, hoặc `multi-tab`), chạy:
> ```bash
> bun plop drawer <moduleName> <componentName> <drawerType> <drawerSize> <hasStatus>
> ```
> *(Chi tiết tại skill `plop-generate`)*

Khi tạo mới hoặc chỉnh sửa Drawer trong hệ thống, bạn **BẮT BUỘC** phải sử dụng component `<StandardFormDrawer>` từ `@/shared/components/StandardFormDrawer` kết hợp với các UI elements chuẩn như `<DrawerSection>`, `<DrawerRow>`, `<DrawerField>`, `<DrawerTopTabItem>`.

## 1. Các thuộc tính bắt buộc của StandardFormDrawer

- `open`: boolean để mở/đóng.
- `mode`: `"view"` hoặc `"edit"`.
- `onClose`: Hàm đóng drawer.
- **`onToggleEdit`**: **Bắt buộc** nếu Drawer hỗ trợ cập nhật dữ liệu. Phải truyền hàm chuyển sang chế độ edit (ví dụ: `() => setMode("edit")`) để hiển thị icon Edit góc trên bên phải.
- `title`, `subtitle`: Tiêu đề chính và phụ.
- **`titleExtra`**: Nếu dữ liệu có trạng thái (status/state), **bắt buộc** dùng `titleExtra` truyền vào component `<Badge>` (từ `@/shared/components/ui/badge` hoặc module status badge) để hiển thị kế bên tiêu đề.
- `actions`: Mảng các nút bấm (Save, Cancel, Close...).
- `confirmOnClose`: Bật `true` nếu đang ở mode `edit` để tránh user vô tình đóng mất data đang nhập.
- `leftPanel`: Nội dung chính của Drawer (hoặc dùng `tabs` cho các Drawer đa góc nhìn).
- **Minimize, Pin & Resize (mặc định bật qua `DrawerModal`)**: hỗ trợ thu nhỏ vào `V2DrawerFloatingDock` góc dưới phải (giữ sống tab nguồn khi chuyển trang), ghim không khóa nền (`Pin`) và kéo mép trái đổi chiều rộng (`360px` → `calc(100vw - 48px)`, double-click để reset).
- **Đa ngôn ngữ (i18n)**: Tất cả text (title, label, placeholder, button...) **bắt buộc** dùng `t(...)` từ `useTranslation("namespace")`.

## 2. Quy chuẩn Kích thước Responsive theo Viewport (`vw`) & Min/Max Width trên Desktop ($\ge 1280px$)

Toàn bộ kích thước Drawer trên Desktop được thiết kế co giãn linh hoạt theo tỷ lệ khung nhìn (**`vw`**) kết hợp với **`min-width`** và **`max-width`** chặt chẽ, tối ưu trải nghiệm cho mọi độ phân giải màn hình từ **1280px (Laptop), 1440px (Desktop), 1920px (FHD), 2K đến 4K Ultrawide**:

| Size Preset | Độ rộng Responsive trên Mobile & Tablet (< 1024px) | Độ rộng Responsive theo `vw` (Desktop $\ge 1280px$) | Desktop Min Width | Desktop Max Width | Mục đích sử dụng thực tế |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`sm`** *(Default 1-col)* | `w-full min-w-0 max-w-full md:w-[90vw]` | `lg:w-[42vw] xl:w-[38vw] 2xl:w-[32vw]` | `420px` (`lg:min-w-[420px]`) | `660px` (`lg:max-w-[660px]`) | Form đơn giản 1 cột: Profile, Đổi mật khẩu, Gán nhãn tags. |
| **`md`** | `w-full min-w-0 max-w-full md:w-[92vw]` | `lg:w-[60vw] xl:w-[54vw] 2xl:w-[48vw]` | `620px` (`lg:min-w-[620px]`) | `980px` (`lg:max-w-[980px]`) | Form 1 cột trung bình: Master data, Cấu hình danh mục kho, Đơn vị tính. |
| **`lg`** | `w-full min-w-0 max-w-full md:w-[95vw]` | `lg:w-[78vw] xl:w-[74vw] 2xl:w-[68vw]` | `840px` (`lg:min-w-[840px]`) | `1380px` (`lg:max-w-[1380px]`) | Form 2 cột vừa phải: Đối tác, Khách hàng Garage, Chi nhánh. |
| **`xl`** *(Default 2-col)* | `w-full min-w-0 max-w-full md:w-[96vw]` | `lg:w-[93vw] xl:w-[90vw] 2xl:w-[88vw]` | `1020px` (`lg:min-w-[1020px]`) | `1780px` (`lg:max-w-[1780px]`) | Chứng từ lớn & Multi-Facet Tabs (~90vw): Hóa đơn ERP, Phiếu kho (PNK/PXK), PO, Sales Orders, Lệnh SX, Sổ báo giá. |
| **`full`** | `w-full min-w-0 max-w-full md:w-[98vw]` | `lg:w-[calc(100vw-208px)] xl:w-[calc(100vw-208px)]` | `1020px` (`lg:min-w-[1020px]`) | `calc(100vw-208px)` | Báo cáo chi tiết, Canvas Graph Traceability toàn màn hình. |

> **Nguyên tắc an toàn & Responsive cốt lõi**: 
> 1. **Desktop ($\ge 1024px$)**: Bề rộng tối đa của Drawer luôn được giới hạn bởi `max-width: calc(100vw - 208px)` để **không bao giờ che khuất Sidebar** bên trái hệ thống.
> 2. **Mobile & Tablet ($< 1024px$)**: Drawer tự động chiếm `100vw` và `100dvh` toàn màn hình (`border-radius: 0; border: none; min-width: 0`), đảm bảo không có bất kỳ class `min-w` cứng nào gây tràn màn hình sang phải.

---

## 2.1. 📱 Quy Chuẩn Tối Ưu Trải Nghiệm Mobile & Tablet (Mobile Excellence Standards)

1. **Thích ứng Chiều cao Động & Safe Area Insets**:
   - Drawer container tự động thích ứng với `100dvh` (Dynamic Viewport Height) để không bị che khuất bởi thanh điều hướng trình duyệt di động (iOS Safari / Chrome Android).
   - Tự động bổ sung `padding-top: env(safe-area-inset-top, 0px)` và `padding-bottom: env(safe-area-inset-bottom, 0px)` để tránh tai thỏ (Notch) và thanh gạt Home (Home Indicator).
2. **Khoảng cách Đệm Responsive (Body Padding)**:
   - Body của Drawer sử dụng `p-3 sm:p-4 md:p-[18px]` để tiết kiệm diện tích tối đa trên màn hình di động (360px–430px) mà vẫn thoáng đãng trên máy tính bảng và desktop.
3. **Thanh Header & Nút Điều Khiển Cảm Ứng**:
   - Nút Toàn màn hình (`Maximize2` / `Minimize2`) tự động ẩn trên Mobile/Tablet (`hidden lg:inline-flex`) vì giao diện đã mặc định toàn màn hình.
   - Nút Đóng `X` và các nút hành động đạt kích thước cảm ứng tối thiểu $\ge 32px \times 32px$ (trên mobile) giúp thao tác ngón tay chính xác 100%.
4. **Thanh Tab Trên Đỉnh (`DrawerTopTabBar`) & Khung Liên Quan (`DrawerRelatedDeck`)**:
   - Negative margin tự động đồng bộ hoàn hảo với Body: `-mx-3 -mt-3 sm:-mx-4 sm:-mt-4 md:-mx-[18px] md:-mt-[18px]`.
   - Danh sách tabs hỗ trợ cuộn ngang mượt mà bằng ngón tay (`touch-pan-x`, `-webkit-overflow-scrolling: touch`, `scrollbar-none`) với padding đệm đuôi (`pr-2`).
5. **Khử Cuộn Lồng trên Mobile (`DrawerSection fitViewportHeight`)**:
   - Trên desktop, các section có `fitViewportHeight` áp dụng `lg:max-h-[calc(100vh-210px)]`. Trên mobile ($< 1024px$), tự động chuyển về `max-h-none` để người dùng cuộn 1 trục dọc tự nhiên, không bị kẹt ngón tay trong các vùng cuộn lồng nhau.
6. **Footer Tự Động Xuống Dòng & Giữ Vị Trí Cố Định (Sticky Footer)**:
   - Footer hỗ trợ `flex-wrap sm:flex-nowrap` với `gap-2`, đảm bảo các nút bấm (Lưu, Đóng, Hủy) không bị tràn mép và có padding đáy an toàn `paddingBottom: max(0.75rem, env(safe-area-inset-bottom, 0.75rem))`.

---

## 2.2. 🎨 Quy Tắc Bảng Màu & Tuyệt Đối Cấm Màu Xanh Dương (No Blue Mandate)

> [!CAUTION]
> **TUYỆT ĐỐI KHÔNG SỬ DỤNG MÀU XANH DƯƠNG (`blue-*`, `bg-blue-*`, `text-blue-*`, `border-blue-*`)** trong toàn bộ Drawer (Header, Tabs, Badges, Banners, Progress Bars, Stat Cards, Right Panel, Icons, Buttons).
> 
> **Thay thế bằng hệ màu chuẩn:**
> 1. **Neutral Palette (Mặc định)**: Dùng `foreground`, `muted`, `muted-foreground`, `border`, `slate-*`, `zinc-*`, `neutral-*` cho thông tin chung, text, metadata, badge trạng thái đang xử lý (`IN_PROGRESS`), đường phân cách.
> 2. **Brand Primary**: Dùng `primary`, `bg-primary`, `text-primary` cho nút hành động chính, thanh tiến độ đang chạy.
> 3. **Semantic Colors**:
>    - **Thành công / Hoàn thành (100% / Completed)**: Dùng `emerald-*` (`bg-emerald-50 text-emerald-700 border-emerald-200`, `bg-emerald-500`).
>    - **Cảnh báo / Tiến trình / Nhắc nhở**: Dùng `amber-*` hoặc `neutral / muted` (`bg-amber-50 text-amber-800 border-amber-200` hoặc `bg-muted text-foreground border-border`).
>    - **Lỗi / Hủy / Nguy hiểm**: Dùng `destructive` / `red-*` (`bg-destructive/10 text-destructive border-destructive/20`).

---

## 3. Phân loại Kiến trúc Drawer trong Toàn hệ thống ERP

Trong hệ thống ERP, Drawer được chuẩn hóa thành 3 mô hình kiến trúc rõ ràng:

```mermaid
graph TD
  A[Yêu cầu thiết kế Drawer] --> B{Độ phức tạp & Ngữ cảnh}
  B -->|Form đơn giản 1 góc nhìn| C[1-Column Drawer: sm/md]
  B -->|Chứng từ tĩnh 2 cột| D[2-Columns Static Drawer: lg/xl]
  B -->|Chứng từ nghiệp vụ đa góc nhìn| E[Top Navigation Tabs Drawer: xl]
  
  E --> E1[Tab 1: Form / Sheet Preview Chính]
  E --> E2[Tab 2: Nghiệp vụ Tài chính / Dòng tiền / Hạch toán]
  E --> E3[Tab 3: Chứng từ Liên kết Traceability Graph]
  E --> E4[Tab 4: Lịch sử & Đồng bộ Audit Timeline]
```

1. **1-Column Drawer (`layout="1-column"`, `size="sm"` hoặc `"md"`)**: Dành cho form ngắn, cập nhật 1 đối tượng đơn lẻ (User Profile, Company Settings, Danh mục, Đơn vị tính).
2. **2-Columns Static Drawer (`layout="2-columns"`, `size="lg"` hoặc `"xl"`)**: Dành cho form chứng từ tĩnh không có nhiều phân hệ con (Partner Info, Simple Voucher).
3. **Multi-Facet Document Drawer với Top Navigation Tabs (`tabs: DrawerTopTabItem[]`, `size="xl"`)**: **QUY CHUẨN BẮT BUỘC** cho tất cả các chứng từ và đối tượng nghiệp vụ lớn có nhiều góc nhìn (Hóa đơn ERP, Sổ báo giá Garage, Phiếu kho, Đơn mua hàng PO, Đơn bán hàng SO, Lệnh sản xuất, Sao kê ngân hàng, Hồ sơ khách hàng nợ).

---

## 4. Quy chuẩn Bắt buộc: Multi-Facet Drawer với Top Navigation Tabs (`tabs`)

Đối với tất cả các màn hình chứng từ có $\ge 2$ góc nhìn hoặc có dữ liệu liên quan (Dòng tiền, Hóa đơn, Traceability Graph, Lịch sử, Serial), **BẮT BUỘC sử dụng prop `tabs`** để đưa dải tab điều hướng lên **phía trên (ngay dưới Header)**:

### 🌟 Ưu điểm & Nguyên tắc kiến trúc:
1. **Không nested scroll**: Các tab nghiệp vụ con (*Tài chính*, *Traceability Graph*, *Audit Logs*) chiếm 100% chiều cao Drawer Viewport (`calc(100vh - header - footer)`), loại bỏ hoàn toàn tình trạng tab bị ép ở đáy form hay bị cuộn lồng nhau.
2. **Tab số 1 luôn là Form / Sheet Preview chính** (ví dụ: *Chi tiết hóa đơn*, *Sổ báo giá*, *Chi tiết phiếu kho*, *Chi tiết đơn PO*).
3. **Cột phải (Right Panel) cố định thông tin chung & Phân loại**: Hiển thị metadata, trạng thái, phân loại nghiệp vụ và hiệu quả tài chính tóm tắt xuyên suốt các tab.
4. **Hỗ trợ `hideRightPanel: true`**: Cho các tab cần không gian đồ họa 100% full width như Mạng lưới chứng từ liên kết Canvas Graph (`@xyflow/react`).
5. **Hỗ trợ `badgeCount` & Icons**: Hiển thị số lượng giao dịch, hóa đơn hoặc logs trên từng tab.
6. **Bảng nhúng trong DrawerSection (No Border Wrapper & Variant Spreadsheet)**: Đặt trực tiếp `<StandardTable variant="spreadsheet">` bên trong `<DrawerSection>`. **TUYỆT ĐỐI KHÔNG** bọc thêm thẻ `div` có `border`, `rounded-xl`, `bg-background` xung quanh bảng. Cột STT (`#`) dùng `{idx}` trực tiếp (không cộng thêm).

### Mẫu cấu trúc Tab chuẩn cho các phân hệ ERP:

| Phân hệ / Module | Tab 1 (Main Content) | Tab 2 (Transactions / Execution) | Tab 3 (Financials / NetOff) | Tab 4 (Network Graph) | Tab 5+ (Attachments / Accounting / History) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hóa đơn ERP** (`ErpInvoiceInternalDrawer`) | **Chi tiết** (XML/PDF + Form) | **Giao dịch** (Hồ sơ đối tác & Hóa đơn liên quan 2 cột) | **Tài chính** (Cấn trừ sao kê) | **Chứng từ liên kết** (Traceability Graph - full width) | **Đính kèm** $\to$ **Hạch toán** $\to$ **Lịch sử** |
| **Sổ báo giá Garage** (`GarageCaseStandaloneDrawer`) | Chi tiết báo giá (Preview Sheet) | Dịch vụ & Phụ tùng thi công | Tài chính & Công nợ (Settlements) | Chứng từ liên kết (Traceability Graph - full width) | Lịch sử & Đồng bộ (Audit Timeline) |
| **Đơn mua hàng PO** (`PurchaseOrderDrawer`) | Chi tiết đơn PO (Items & Pricing) | Tiến độ nhập & Thanh toán (GR Timeline) | Công nợ & Hóa đơn VAT | Chuỗi chứng từ PO (Traceability Graph - full width) | Lịch sử đơn hàng (Audit Timeline) |
| **Phiếu kho NK/XK/KK** (`InventoryVoucherFormDrawer`) | Chi tiết phiếu kho (Lines & Quantities) | Định danh Serial / Lots (Lifecycles) | Định giá vốn & Phí phát sinh | Chứng từ gốc liên kết (Traceability Graph - full width) | Lịch sử xuất nhập (Audit Timeline) |
| **Đơn bán hàng SO** (`SoFormDrawer`) | Chi tiết đơn bán (SO Lines) | Bàn giao Serial & Thu tiền | Hạch toán doanh thu | Mạng lưới phân phối (Traceability Graph - full width) | Lịch sử đơn SO (Audit Timeline) |
| **Lệnh sản xuất** (`ProductionOrderDrawer`) | Lệnh SX & Định mức BOM | As-Built BOM & Xuất nhập NVL | Nhật ký công đoạn | Luồng chuỗi cung ứng (Traceability Graph - full width) | Lịch sử sản xuất (Audit Timeline) |
| **Sao kê ngân hàng** (`BankTransactionDetailDrawer`) | Chi tiết giao dịch (Txn Meta) | Đối soát & Cấn trừ hóa đơn | Định khoản kế toán sổ quỹ | Mạng lưới dòng tiền (Traceability Graph - full width) | Lịch sử đối soát (Audit Timeline) |

---

### Mẫu Code Chuẩn Multi-Facet Drawer với Top Tabs:

```tsx
import React, { useState } from "react";
import {
  StandardFormDrawer,
  DrawerAuditTimeline,
  type DrawerTopTabItem,
} from "@/shared/components/StandardFormDrawer";
import { DrawerSection, DrawerRow, DrawerField, inputCls } from "@/shared/components/DrawerModal";
import { DrawerDocumentTraceability } from "@/shared/components/drawer/DrawerDocumentTraceability";
import { Badge } from "@/shared/components/ui/badge";
import { FileText, Wallet, Link2, History } from "lucide-react";
import { useTranslation } from "react-i18next";

export function StandardDocumentDrawer({ open, onClose, mode, setMode, documentData, auditLogs, settlements, linkedInvoices }) {
  const { t } = useTranslation("documents");
  const [activeTab, setActiveTab] = useState<string>("details");

  const drawerTabs: DrawerTopTabItem[] = [
    // Tab 1: Nội dung chi tiết chính (Main Content được phân chia thành các DrawerSection chuẩn mực)
    {
      key: "details",
      label: t("Chi tiết chứng từ"),
      icon: <FileText className="w-3.5 h-3.5" />,
      content: (
        <div className="space-y-4 pb-4">
          {/* Section 1 (Main Content): Thông tin phiếu & Form nhập liệu */}
          <DrawerSection title={t("Thông tin phiếu")} collapsible defaultCollapsed={false}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <DrawerField label={t("Mã chứng từ")}>
                <Input value={documentData.code} readOnly className={inputCls} />
              </DrawerField>
              <DrawerField label={t("Ngày hạch toán")}>
                <Input value={documentData.date} readOnly className={inputCls} />
              </DrawerField>
            </div>
          </DrawerSection>

          {/* Section 2 (Main Content): Bảng dữ liệu nhúng (DataTable / StandardTable) */}
          <DrawerSection
            title={`${t("Danh sách mặt hàng")} (${documentData.lines?.length || 0})`}
            titleExtra={
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {/* Nút hành động, thêm dòng hoặc bộ lọc */}
              </div>
            }
            collapsible
            defaultCollapsed={false}
          >
            <StandardTable
              tableId="drawer-detail-lines"
              enableFullscreen
              tableTitle={t("Danh sách mặt hàng")}
              columns={itemColumns}
              items={documentData.lines || []}
              getRowKey={(r) => r.id}
            />
          </DrawerSection>

          {/* Section 3 (Main Content): Ghi chú & Điều khoản */}
          <DrawerSection title={t("Ghi chú & Điều khoản")} collapsible defaultCollapsed={true}>
            <DrawerField label={t("Nội dung ghi chú")}>
              <Textarea value={documentData.notes || ""} readOnly className={inputCls} />
            </DrawerField>
          </DrawerSection>
        </div>
      ),
    },

    // Tab 2: Tài chính, Dòng tiền & Cấn trừ
    {
      key: "financials",
      label: t("Tài chính & Dòng tiền"),
      icon: <Wallet className="w-3.5 h-3.5" />,
      badgeCount: (settlements?.length || 0) + (linkedInvoices?.length || 0),
      content: (
        <DocumentFinancialSection
          documentId={documentData.id}
          settlements={settlements}
          linkedInvoices={linkedInvoices}
        />
      ),
    },

    // Tab 3: Mạng lưới chứng từ liên kết (Traceability Graph)
    {
      key: "linked_docs",
      label: t("Chứng từ liên kết"),
      icon: <Link2 className="w-3.5 h-3.5" />,
      badgeCount: linkedInvoices?.length || 0,
      hideRightPanel: true, // Bung 100% full width khi xem Graph
      content: (
        <DrawerDocumentTraceability
          rootId={documentData.id}
          rootType="INVOICE" // hoặc GARAGE_CASE, PURCHASE_ORDER, etc.
          fetchGraph={(id) => fetchTraceabilityGraph(id)}
        />
      ),
    },

    // Tab 4: Lịch sử & Đồng bộ (Audit Timeline)
    {
      key: "history",
      label: t("Lịch sử thao tác"),
      icon: <History className="w-3.5 h-3.5" />,
      badgeCount: auditLogs?.length || 0,
      content: (
        <div className="p-3 bg-surface/50 rounded-xl border border-border/70">
          <DrawerAuditTimeline items={auditLogs} />
        </div>
      ),
    },
  ];

  return (
    <StandardFormDrawer
      open={open}
      mode={mode}
      onClose={onClose}
      onToggleEdit={() => setMode("edit")}
      title={`${t("Chứng từ:")} ${documentData.code}`}
      titleExtra={<Badge variant="default">{documentData.statusName}</Badge>}
      layout="2-columns"
      size="xl"
      collapsibleRightPanel={true}
      tabs={drawerTabs}
      defaultTabKey="details"
      rightPanel={
        <div className="space-y-3 pb-3">
          <DrawerSection title={t("Thông tin chung")} collapsible defaultCollapsed={false}>
            <DrawerRow label={t("Số chứng từ")} value={documentData.code} />
            <DrawerRow label={t("Ngày phát sinh")} value={documentData.date} />
            <DrawerRow label={t("Đối tác")} value={documentData.partnerName} />
          </DrawerSection>

          <DrawerSection title={t("Phân loại & Ghi chú ERP")} collapsible defaultCollapsed={false}>
            <DrawerRow label={t("Phân loại")} value={<ClassificationBadge value={documentData.classification} />} />
            <DrawerRow label={t("Ghi chú")} value={documentData.notes || "—"} />
          </DrawerSection>
        </div>
      }
    />
  );
}
```

---

## 5. Quy tắc cho 1-Column Drawer (Profile, Changelog, Cấu hình đơn giản)

Dành cho các form đơn giản không có nhiều phân hệ (như Company Profile, User Profile, Changelog Timeline, Cấu hình danh mục):

- Bắt buộc set `layout="1-column"`.
- Bắt buộc set `size="sm"` (hoặc `"md"` nếu form hiển thị Timeline / nội dung chi tiết).
- Toàn bộ nội dung được truyền vào prop `leftPanel`.
- Không sử dụng `rightPanel`.

---

## 6. Quy chuẩn Bắt buộc về `<DrawerSection>`, Expand/Collapse Cột Phải & Toàn Màn Hình (`layout="2-columns"`)

1. **Mặc định BẬT Nút Toàn Màn Hình (Fullscreen Mode) trên Header cho Drawer 2 Cột**:
   - Trong mọi Drawer 2 cột (`layout="2-columns"`), hệ thống **tự động kích hoạt nút Toàn màn hình (`Maximize2` / `Minimize2`)** trên thanh Header ngay bên cạnh nút Thu gọn/Mở rộng cột phải.
   - Khi click nút Toàn màn hình, Drawer mở rộng sang kích thước tối đa (`w-[calc(100vw-208px)]`), tận dụng 100% diện tích màn hình trên desktop mà không che khuất sidebar.
   - **Tích hợp phím tắt `Esc`**: Khi Drawer đang ở chế độ Toàn màn hình, nhấn phím `Esc` lần đầu sẽ thu nhỏ Drawer về kích thước ban đầu; nhấn `Esc` lần tiếp theo sẽ đóng Drawer.

2. **Mặc định BẬT Expand/Collapse cho Cột Phải (`layout="2-columns"`)**:
   - Trong mọi Drawer 2 cột (`layout="2-columns"`), hệ thống **tự động kích hoạt nút Thu gọn / Mở rộng cột phải (`ChevronRight`/`ChevronLeft`)** trên thanh Header (`collapsibleRightPanel` mặc định là `true`).
   - Người dùng có thể nhấn nút mũi tên trên Header để thu gọn cột phải về cạnh phải màn hình bất cứ lúc nào để mở rộng 100% diện tích cho cột trái (như bảng dữ liệu hoặc form chính).
   - Với các tab con tự chia 2 cột nội bộ (như tab Chi tiết theo đối tượng), **BẮT BUỘC** bổ sung nút toggle Thu gọn/Mở rộng cột phải trên thanh toolbar/titleExtra, và khi đóng lại cột trái bung rộng 100% `w-full`.

3. **Mặc định BẬT Expand/Collapse cho `<DrawerSection>` & Chỉ kích hoạt khi click vào icon mũi tên (Arrow Icon Only)**:
   - Mọi vùng nội dung trong Drawer (cả 1-column lẫn 2-columns) **BẮT BUỘC** phải được bọc trong `<DrawerSection title="...">`.
   - Thuộc tính `collapsible` **mặc định là `true`** (`defaultCollapsed={false}`), tự động hiển thị nút icon mũi tên `ChevronDown` có hỗ trợ hover state và xoay mượt mà.
   - **Chỉ Expand/Collapse khi click vào Arrow Icon (`ChevronDown`)**: Tuyệt đối **KHÔNG** bắt sự kiện click trên toàn bộ thanh tiêu đề/header của `<DrawerSection>`. Việc tách biệt này giúp tránh vô tình thu gọn section khi người dùng click vào text tiêu đề, copy text, click badge, hoặc thao tác các nút chức năng trong `titleExtra`.
   - **Xử lý Chiều cao khi Collapsed**: Khi `collapsed={true}`, thẻ `<DrawerSection>` **BẮT BUỘC tự động co về `h-auto`**, không giữ các class ép chiều cao như `h-full` hoặc `h-[calc(100vh-210px)]` để tránh tạo ra khoảng trắng lớn vô nghĩa. Khi bọc bảng với `fitViewportHeight`, luôn truyền `fitViewportHeight={!isCollapsed}` và container ngoài `className={cn("flex flex-col", !isCollapsed ? "h-[calc(100vh-210px)]" : "h-auto")}`.

4. **Quy chuẩn `<DrawerSection>` cho Cột Trái / Main Content (Left Panel & Tabs Content)**:
   - **BẮT BUỘC phân nhóm nội dung chính bằng `<DrawerSection>`**: Tuyệt đối không thả các trường input, textarea hay bảng dữ liệu trôi nổi không tiêu đề trong Main Content (`leftPanel` hoặc nội dung các tab).
   - **Cấu trúc 3 phân vùng chuẩn trong Main Content**:
     1. **Phân vùng 1 — Thông tin phiếu / Master Data**: Bọc các `<DrawerField>` / `<DrawerRow>` trong layout grid (`grid grid-cols-1 md:grid-cols-2 gap-3`).
     2. **Phân vùng 2 — Bảng dữ liệu nghiệp vụ chính (Embedded DataTable)**: Bọc `<DataTable>` hoặc `<StandardTable>` bên trong `<DrawerSection title="..." titleExtra={...}>`. Tiêu đề bắt buộc hiển thị số lượng dòng `(N)`, `titleExtra` chứa các nút hành động theo ngữ cảnh (Thêm dòng mới, Nút xóa bộ lọc nếu bảng có filter active, hoặc Fullscreen toggle).
     3. **Phân vùng 3 — Ghi chú, Điều khoản & Custom Fields**: Bọc các trường bổ sung ở cuối, mặc định có thể để `defaultCollapsed={true}` để tiết kiệm diện tích cuộn dọc.

5. **Quy tắc Giảm thiểu Border & Chuẩn hóa Timeline (No Nested Borders Overload)**:
   - **Tuyệt đối tránh** lồng quá nhiều border card (`border border-border`) bên trong DrawerSection khiến giao diện bị nặng nề, rối mắt.
   - Khi hiển thị Dòng thời gian (Timeline / History / Changelog / Audit Logs):
     - **BẮT BUỘC** sử dụng cấu trúc trục dọc thanh thoát:
       - Trục dọc (`spine`): `w-[2px] bg-slate-300 dark:bg-slate-700` liên tục.
       - Node tròn (`w-7 h-7 rounded-full`): Hiển thị icon hành động nổi bật.
       - Dotted horizontal connector: `border-t-2 border-dotted border-slate-300 dark:border-slate-700` nối từ trục vào nội dung.
       - Dòng tiêu đề: Tên sự kiện/phiên bản + Badge/Actor ở bên trái, Ngày giờ/Timestamp căn phải thẳng hàng.
       - Nội dung chi tiết: Danh sách bullet không viền khung cứng, sử dụng soft pill/dot phân loại để giao diện thoáng, tinh tế và cao cấp.

6. **Prop `hideHeader` / `hideTitle` cho `<DrawerSection>` (Container Kính Mờ Không Tiêu Đề)**:
   - Khi cần bọc một vùng giao diện (ví dụ: nhóm 4 thẻ KPI summary, banner thông báo, headerless card group) trong phong cách chuẩn mực của Drawer (kính mờ glassmorphism `backdrop-blur`, viền `border-border/80`, shadow mịn và padding đều), sử dụng prop `hideHeader={true}` (hoặc `hideTitle={true}`).
   - Khi bật prop này, thanh tiêu đề uppercase và nút mũi tên expand/collapse sẽ được ẩn hoàn toàn, render trực tiếp nội dung con trong khung chứa thanh lịch mà không làm vỡ ngôn ngữ thiết kế chung.

---

## 7. Quy tắc cho Cột Phải (Right Panel) & Kiến Trúc 3 Tầng Chuẩn Hóa (3-Tier Right Panel Architecture)

Đối với các Drawer 2 cột (`layout="2-columns"`), Cột phải (Right Panel) được chuẩn hóa theo **Kiến trúc 3 Tầng (3-Tier Structure)** đồng nhất trên toàn hệ sinh thái ERP (Hóa đơn, Sao kê, Phiếu kho, Đơn hàng, v.v.):

```mermaid
graph TD
  A[Right Panel Container] --> B[Tầng 1: THÔNG TIN CHUNG]
  A --> C[Tầng 2: THUỘC TÍNH MẶC ĐỊNH]
  A --> D[Tầng 3: THUỘC TÍNH TÙY CHỈNH]
  
  B --> B1[View Mode: Icon-based Building2, MapPin, Calendar, FileText + CopyButton]
  B --> B2[Edit Mode: Combobox Chi nhánh, BufferedTextarea Ghi chú, Tag Selector]
  
  C --> C1[System / Global Attributes: is_system = true, Phân loại nghiệp vụ, Trạng thái kiểm duyệt]
  
  D --> D1[ModuleEntityCustomFieldsSection: Danh mục & Dynamic Custom Fields]
```

### 7.1. Tầng 1 — THÔNG TIN CHUNG (`GeneralInfoSection`)
- **Dùng chung 1 component duy nhất** xuyên suốt tất cả các Tab của Drawer (ví dụ: Tab Chi tiết, Tab Tài chính, Tab Đối tác...).
- **Chế độ Xem (View Mode)**:
  - Hiển thị theo phong cách **Icon-based** thanh lịch, dễ đọc:
    - Đối tác: Icon `<Building2 className="w-3.5 h-3.5 text-muted-foreground/70" />` kèm `<CopyButton />`.
    - Chi nhánh: Icon `<MapPin className="w-3.5 h-3.5 text-muted-foreground/70" />` (tự động resolve UUID sang tên chi nhánh rõ ràng, vd: "Đào Trí", qua `branchOptions`).
    - Ngày chứng từ / giao dịch: Icon `<Calendar className="w-3.5 h-3.5 text-muted-foreground/70" />` định dạng qua `formatGMT7(date, "date")`.
    - Ghi chú / Diễn giải: Icon `<FileText className="w-3.5 h-3.5 text-muted-foreground/70" />` với class `whitespace-pre-wrap break-words`.
    - Thẻ nhãn (Tags): `<EntityTagSelector readOnly={true} />`.
- **Chế độ Chỉnh sửa (Edit Mode)**:
  - Chi nhánh: `<Combobox options={branchOptions} value={branchId} onChange={...} />`.
  - Ghi chú / Diễn giải: `<BufferedTextarea value={notes} onChange={...} rows={3} />` (hỗ trợ debounce 500ms, nút `X` xóa nhanh tức thì).
  - Thẻ nhãn (Tags): `<EntityTagSelector readOnly={false} />`.

### 7.2. Tầng 2 — THUỘC TÍNH MẶC ĐỊNH (`DefaultAttributesSection`)
- Tiêu đề: `THUỘC TÍNH MẶC ĐỊNH` (`DrawerSection collapsible defaultCollapsed={false}`).
- Hiển thị các trường cốt lõi hệ thống (`is_system = true`), ví dụ:
  - Phân loại hóa đơn bán ra / mua vào (kèm `<AttributeTypeBadge type="system" />`).
  - Trạng thái kiểm duyệt hợp lý, hợp lệ (`isValid` checkbox).

### 7.3. Tầng 3 — THUỘC TÍNH TÙY CHỈNH (`ModuleEntityCustomFieldsSection`)
- Sử dụng component chuẩn `<ModuleEntityCustomFieldsSection>` với:
  - `moduleKey="<MODULE_KEY>"` (vd: `"INVOICE_IN"`, `"INVOICE_OUT"`, `"BANK_TXN"`, `"BOM"`).
  - `title={t("customAttributes", "THUỘC TÍNH TÙY CHỈNH")}`.
  - Tự động ẩn khi không có thuộc tính hoặc danh mục được cấu hình (`empty state`).

---

## 8. Quy tắc cho Thông tin Phụ trợ đính kèm dưới đáy (`relatedTabs`)

Đối với các form 1 cột hoặc 2 cột **đơn giản** không chia thành nhiều tab nghiệp vụ ngang hàng, nếu chỉ cần đính kèm tệp tóm tắt (`<DrawerAttachmentsDeck>`) hoặc khung ghi chú thảo luận (`<DrawerInternalNotes>`), có thể sử dụng prop `relatedTabs` dưới đáy.
- **Lưu ý**: Đối với tất cả chứng từ có *Traceability Graph*, *Hạch toán*, *Sao kê cấn trừ*, **BẮT BUỘC sử dụng Top Navigation Tabs (`tabs`)** thay vì nhồi vào `relatedTabs` dưới đáy.

---

## 9. Quy chuẩn Tối ưu Hiệu năng & Trải nghiệm Nhập liệu trong Drawer

1. **Memoize mảng `tabs` với `useMemo`**:
   - Khi truyền prop `tabs` vào `<StandardFormDrawer>`, **bắt buộc** bọc mảng tabs trong `useMemo`.
   - **Tuyệt đối tránh** truyền cả object form tổng vào dependency array của `tabs`. Chỉ liệt kê các trường cụ thể mà các tab thực sự phụ thuộc (như `form.accountingEnabled`, `form.pendingChanges`), tránh việc người dùng gõ ghi chú hay custom fields làm re-render toàn bộ 6 tabs.

2. **Cơ chế Local Buffered Input cho Text / Textarea**:
   - Khi tạo input text hoặc textarea trong Drawer hoặc Custom Config, sử dụng local state với debounce (500ms) kết hợp flush đồng bộ khi `onBlur`.
   - Người dùng gõ phím/xóa phím phản hồi tức thì 0ms (60fps) mà không làm lag main thread.

3. **Nút Xóa nhanh (Clear Button) chuẩn UI/UX**:
   - Trên nút `X` clear value, **bắt buộc sử dụng `onMouseDown={(e) => { e.preventDefault(); handleClear(e); }}`** thay vì chỉ dùng `onClick`.
   - `e.preventDefault()` trong `onMouseDown` ngăn trình duyệt kích hoạt sự kiện `blur` trước khi click, giúp xóa trắng ô input tức thì 0ms và giữ nguyên con trỏ focus cho người dùng.

---

## 10. Kiến Trúc V2: Nâng Cấp Drawer Sang `V2StandardDrawer` & `V2FormField` (Golden Pattern)

Đối với các module đang trong lộ trình migrate V1 sang V2 hoặc refactor chuẩn V2-ready (ví dụ: `garage-cashflow-drawer`):

### 1. Thành phần V2 chuẩn hóa:
- **Khung Drawer**: Sử dụng `<V2StandardDrawer>` từ `@/v2/shared/components/organisms/v2-standard-drawer` thay cho `StandardFormDrawer`.
- **Phân tử trường nhập/hiển thị**: Sử dụng `<V2FormField>` từ `@/v2/shared/components/molecules/v2-form-field` thay cho việc tách đôi code giữa `DrawerRow` và `DrawerField`. Cấu hình `viewing={mode === "view"}` để tự động switch giữa chế độ xem và sửa.
- **Khung Section**: Dùng `<DrawerSection>` từ `@/v2/shared/components/molecules/v2-drawer-section` (bật `collapsible` khi cần thu gọn).
- **Badge Tiêu Đề**: Dùng `<Badge>` từ `@/v2/shared/ui/badge` (hỗ trợ variant `outline`, `success`, `warning`, `destructive`).
- **Modal Xác Nhận**: Dùng `<V2ConfirmModal>` từ `@/v2/shared/components/molecules/v2-confirm-modal` (`variant="warning"` hoặc `variant="danger"`).

### 2. Ưu điểm cốt lõi của Pattern V2FormField trong Drawer:
```tsx
// Gộp 100% logic View & Edit vào 1 field duy nhất:
<V2FormField
  label={t("code", "Mã chứng từ")}
  type={V2FormFieldType.TEXT}
  viewing={mode === "view"}
  value={mode === "view" ? voucher.code : formData.code}
  onChange={(val) => setFormData(p => ({ ...p, code: val }))}
  copyable
  uppercase
/>
```
- **Lưu ý (drawer dưới `src/v2/`)**: view mode phải render thông tin bằng `V2DrawerRowList`, không render control nhập hay hộp giống ô nhập (`V2ReadValue`, `V2TextField viewing`). Xem "View mode: render thông tin, không render ô nhập" trong `v2-drawer.md`. `V2FormField viewing` chỉ dùng cho drawer đang chuyển tiếp từ V1.
- (Pattern gộp View và Edit vào một field áp dụng cho drawer đang chuyển tiếp từ V1) Loại bỏ sự phân mảnh giữa các file `[Name]DrawerViewSection.tsx` và `[Name]DrawerEditSection.tsx`.
- Tự động định dạng ngày tháng (`type="date"`), tiền tệ (`type="number"`), sao chép mã (`copyable`), tra cứu nhãn enum/select (`options`).
- Trường phức tạp hoặc combobox phụ thuộc có thể dùng `type="custom"` kèm `render={() => <MyCombobox ... />}`.
- Đảm bảo nghiêm ngặt quy tắc kích thước file: **cảnh báo ở 180 LoC, chặn ở 250 LoC** theo `/erp-ui-structure`.

### 3. Khởi tạo & render Form bằng Mảng cấu hình (Config Array) với `V2FormGrid`:
Để chuẩn hóa form theo kiến trúc data-driven (Config Array) và loại bỏ việc JSX lặp đi lặp lại nhiều thẻ `<V2FormField>`, sử dụng `<V2FormGrid>`:
```tsx
import { V2FormGrid, type V2FormFieldConfig } from "@/v2/shared/components/molecules/v2-form-grid";

// 1. Định nghĩa enum tập trung:
export enum MyFieldKey {
  TRANS_DATE = "transDate",
  PAYMENT_METHOD = "paymentMethod",
  AMOUNT = "amount",
}

// 2. Mảng cấu hình field (tách riêng file [module].fields.ts / .fields.tsx < 180 LoC):
export const myFieldConfigs: V2FormFieldConfig<FormData>[] = [
  {
    name: MyFieldKey.TRANS_DATE,
    label: t("transDate", "Ngày giao dịch"),
    type: V2FormFieldType.DATE,
    required: true,
  },
  {
    name: MyFieldKey.PAYMENT_METHOD,
    label: t("paymentMethod", "Phương thức"),
    type: V2FormFieldType.SELECT,
    options: PAYMENT_METHOD_OPTIONS,
  },
  {
    name: MyFieldKey.AMOUNT,
    label: t("amount", "Số tiền"),
    required: true,
    renderView: (_p, _displayVal, values) => `${values.amount?.toLocaleString()} đ`,
    renderEdit: (_p, onChange, values) => (
      <AmountInput value={values.amount} onChange={onChange} />
    ),
  },
];

// 3. Render tự động trong Section:
<V2FormGrid
  columns={2}
  viewing={mode === "view"}
  values={formData}
  onChange={(name, val) => setFormData(prev => ({ ...prev, [name]: val }))}
  fields={myFieldConfigs}
/>
```
- Tự động đồng bộ `renderView` (khi `viewing={true}`) và `renderEdit` (khi `viewing={false}`), ngăn chặn triệt để hiện tượng lộ interactive inputs (combobox, select dropdowns) ở chế độ Xem.
- Dễ dàng unit test: kiểm tra DOM không render inputs ở view mode và render đầy đủ control ở edit mode.

---

## 11. Mạng lưới chứng từ liên kết (`DrawerDocumentTraceability`)

Dùng cho drawer chứng từ kế toán/kinh doanh (Hóa đơn, PO, SO, Phiếu dịch vụ Garage, Phiếu kho, Sao kê) khi cần xem chuỗi Đơn hàng/Kho → Hóa đơn → Dòng tiền → Sổ cái và ghép nối hoặc gỡ liên kết ở chế độ Edit. Nội dung dưới đây đã đối chiếu code ngày 2026-11-03 (gồm cả hai nơi gọi Garage và Hóa đơn).

- **Vị trí gắn**: làm `content` của một tab trong prop `tabs` (mục 4), không đưa vào `relatedTabs` (mục 8). Mẫu thực tế dùng component V1: `src/modules/garage/components/GarageCaseStandaloneDrawer.tsx` (tab `linked_docs`, `hideRightPanel: true`). Drawer Hóa đơn (`ErpInvoiceDrawerTabs.tsx`, sub-tab Chứng từ liên kết trong tab `invoice_details`) hiện dùng bản V2 `V2DocumentTraceability` bên trong drawer V1, qua `ErpInvoiceLinkedDocsSection.tsx`; bản V2 có thêm prop `onOpenDocument`.
- **Import**: `import { DrawerDocumentTraceability } from "@/shared/components/drawer/DrawerDocumentTraceability"` (cũng có qua barrel `@/shared/components/drawer`). Nguồn: `src/shared/components/drawer/DrawerDocumentTraceability/`.
- **Props** (`types.ts`): `rootId`, `rootType?`, `fetchGraph?`, `graphData?` (truyền khi cha quản lý state và optimistic update), `editMode?`, `allowEdit?`, `allowedDocTypes?`, `onAddLink?(stageKey?, docType?)`, `onUnlinkNode?(node)`, `onEditManualSettlement?(node)`, `className?`.
- **4 stage** (`STAGES_CONFIG` trong `constants.ts`): `ORDER_STOCK` (1), `INVOICE` (2), `PAYMENT` (3), `GENERAL_LEDGER` (4). Loại chứng từ nào thuộc stage nào: `getStageForDocType()` và `DOC_TYPE_META`.
- **3 chế độ xem**: `canvas` (đồ thị `@xyflow/react`), `pipeline` (các cột stage), `table` (bảng kê: chứng từ 1-hop có nút gỡ liên kết ở `editMode`, chứng từ gián tiếp chỉ xem).
- **Điều hướng node**: `JOURNAL_ENTRY` không mở drawer; thu/chi ngoài sổ (`manual-*`) gọi `onEditManualSettlement`; chứng từ ERP chuẩn gọi `openGlobalErpDocument()` (phát sự kiện `open_erp_document`). Node `restricted` (không đủ quyền) bị che số tiền, vẫn giữ cầu nối trên đồ thị.
- **Gỡ liên kết ở `editMode`**: `onUnlinkNode` chỉ đánh dấu thay đổi chờ lưu ở phía client, không gọi API xóa ngay; cả batch gửi khi người dùng bấm Lưu. Đã kiểm hai nơi gọi: Garage gọi `removeLinkedInvoice`/`removeSettlement` (danh sách pending-deleted trong `useGarageCaseEditForm.ts`) và từ chối bằng toast nếu không ở `editMode`; Hóa đơn thêm `{ type, action: "REMOVE", refId }` vào `form.pendingDocumentChanges`, được xử lý khi lưu trong `useErpInvoiceForm.ts`. Riêng `useTraceabilityLogic` chỉ tự gỡ node/edge khỏi đồ thị và tính lại `summary.totalNetOffAmount` khi không truyền `graphData` (chế độ uncontrolled); khi cha truyền `graphData` (như Garage) thì cha tự cập nhật đồ thị.
- **V2**: bản V2 là organism `v2-document-traceability` trong `src/v2/shared/components/organisms/v2-document-traceability/`; dùng cho drawer dưới `src/v2/` (xem `v2-drawer.md`).
- **Không còn trong tài liệu**: bảng màu thu/chi dạng hex, chi tiết animation canvas, và quy tắc "No-Drag" (code canvas hiện đặt `nodesDraggable` và `nodesConnectable={true}`, chỉ node con có `draggable: false`). Cần chi tiết trực quan thì đọc `constants.ts` (`getNodeVisualMeta`) và `components/CanvasView.tsx`.

## 12. Summary Checklist trước khi hoàn thành:

- [ ] Drawer đã sử dụng `<StandardFormDrawer>` chưa?
- [ ] **Cả Cột trái (Main Content / Tab 1) lẫn Cột phải (Right Panel) đều đã phân chia các khối nội dung thành `<DrawerSection>` có bật `collapsible={true}` chưa?**
- [ ] Size Drawer đã áp dụng chuẩn responsive `vw` kết hợp `min-width` / `max-width` (tối ưu cho desktop $\ge 1280px$, $\ge 1440px$, $\ge 1920px$ và không vượt quá `calc(100vw-208px)`) chưa?
- [ ] **Khả năng hiển thị trên Mobile & Tablet (< 1024px) đã được kiểm tra (không bị tràn ngang, body padding `p-3 sm:p-4 md:p-[18px]`, safe-area insets cho đáy màn hình, nút bấm cảm ứng $\ge 32px$) chưa?**
- [ ] **Nếu Drawer có Top Tabs hoặc Related Deck, negative margins đã khớp với padding body và tab list có hỗ trợ cuộn cảm ứng `touch-pan-x` chưa?**
- [ ] Giao diện đã loại bỏ các border lồng nhau không cần thiết, Timeline đã áp dụng đúng trục dọc spine + dotted connector chưa?
- [ ] Nếu Drawer cho phép cập nhật, đã truyền `onToggleEdit` chưa?
- [ ] Nếu record có trạng thái (status), đã dùng `<Badge>` truyền vào `titleExtra` chưa?
- [ ] Tất cả text tĩnh đã được dùng hook `useTranslation` (i18n) để wrap bằng `t(...)` chưa?
- [ ] **Mọi chứng từ có nhiều góc nhìn (Hóa đơn, Sổ báo giá, PO, SO, Lệnh SX, Kho, Sao kê) đã chuyển sang dùng Top Navigation Tabs (`tabs`) với Tab 1 là Form / Sheet Preview chính chưa?**
- [ ] **Mảng `tabs` đã được bọc `useMemo` với dependencies tường minh chưa?**
- [ ] Các trường text input / textarea đã có local buffer (0ms latency, debounce 500ms, nút `X` onMouseDown) chưa?
- [ ] Tab Mạng lưới chứng từ liên kết (Traceability Graph) đã được cấu hình `hideRightPanel: true` để bung 100% full width chưa?
- [ ] Cột bên phải (Right Panel) đã bao bọc các trường theo `<DrawerSection>`, `<DrawerRow>`, `<DrawerField>` chuẩn chưa?
- [ ] Icon hành động và icon menu context menu đã được dùng màu neutral, không hardcode màu mè chưa?
- [ ] Chức năng cảnh báo đóng Drawer khi đang Edit (`confirmOnClose={mode === 'edit'}`) đã được cấu hình đúng chưa?
- [ ] **Drawer V2: view mode đã render nhãn - giá trị bằng `V2DrawerRowList` (file `*View.tsx`), không còn `V2ReadValue`/`V2TextField viewing`/ô nhập khóa; test khẳng định không có textbox/combobox ở view mode chưa?**

