import * as React from "react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "./garageCaseInvoiceLines.locale";

/** Một món còn tồn trong kho hóa đơn, để đưa vào dòng xuất hóa đơn của phiếu. */
export interface GarageInvoiceStockPick {
  itemCode: string;
  itemName: string;
  unit?: string | null;
  /** Số còn xuất hóa đơn được. */
  qtyOnHand: number;
  /** Giá mua bình quân trên hóa đơn mua vào. */
  avgCost: number;
}

export interface GarageCaseInvoiceStockPickModalProps {
  open: boolean;
  items: readonly GarageInvoiceStockPick[];
  loading?: boolean;
  onPick: (item: GarageInvoiceStockPick) => void;
  onCancel: () => void;
}

const num = (value: number) => Number(value ?? 0).toLocaleString("vi-VN");

/**
 * Chọn món còn tồn trong kho hóa đơn để thêm vào bảng dịch vụ xuất hóa đơn. Mỗi lần bấm thêm một dòng;
 * modal vẫn mở để chọn tiếp cho đủ số tiền của phiếu.
 */
export function GarageCaseInvoiceStockPickModal({
  open,
  items,
  loading = false,
  onPick,
  onCancel,
}: GarageCaseInvoiceStockPickModalProps) {
  const { t } = useV2Translation();
  const k = (key: string, fallback: string) =>
    t(`v2.garageCaseInvoiceLines.stockPick.${key}`, fallback);
  const [search, setSearch] = React.useState("");
  const keyword = search.trim().toLowerCase();
  const shown = keyword
    ? items.filter((item) =>
        `${item.itemCode} ${item.itemName}`.toLowerCase().includes(keyword),
      )
    : items;
  return (
    <V2Modal
      open={open}
      onOpenChange={(next) => !next && onCancel()}
      title={k("title", "Chọn món từ kho hóa đơn")}
      description={k(
        "description",
        "Các món còn tồn theo hóa đơn mua vào. Chọn món để thêm vào dòng xuất hóa đơn; hàng xuất kho thật vẫn theo dịch vụ thực làm.",
      )}
      size="md"
      // Phải nằm trên drawer.
      className="z-[700]"
      overlayClassName="z-[699]"
      footer={
        <V2Button size="sm" variant="outline" onClick={onCancel}>
          {t("v2.common.close", "Đóng")}
        </V2Button>
      }
    >
      <div className="flex flex-col gap-2" data-testid="invoice-stock-pick">
        <V2Input
          aria-label={k("search", "Tìm theo mã hoặc tên")}
          placeholder={k("search", "Tìm theo mã hoặc tên")}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        {loading || shown.length === 0 ? (
          <V2Text variant="body-sm" className="text-muted-foreground">
            {loading
              ? k("loading", "Đang tải kho hóa đơn")
              : k("empty", "Kho hóa đơn không còn món nào để xuất")}
          </V2Text>
        ) : (
          <ul className="flex max-h-80 flex-col divide-y divide-border overflow-y-auto">
            {shown.map((item) => (
              <li
                key={item.itemCode}
                className="flex items-center justify-between gap-3 py-2"
              >
                <div className="min-w-0">
                  <V2Text variant="body-sm" className="truncate font-medium">
                    {item.itemName}
                  </V2Text>
                  <V2Text variant="caption" className="text-muted-foreground">
                    {`${item.itemCode} · ${k("onHand", "còn")} ${num(item.qtyOnHand)} ${item.unit ?? ""} · ${k("cost", "giá mua")} ${num(item.avgCost)}`}
                  </V2Text>
                </div>
                <V2Button
                  size="sm"
                  variant="outline"
                  aria-label={`${k("pick", "Chọn")} ${item.itemCode}`}
                  onClick={() => onPick(item)}
                >
                  {k("pick", "Chọn")}
                </V2Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </V2Modal>
  );
}
