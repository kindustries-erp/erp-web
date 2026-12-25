import { useViewport } from "@/v2/shared/hooks/useViewport";

/** Dưới mức này thì bảng hạng mục quá thấp nếu cố định bố cục, nên để cuộn cả trang. */
const MIN_WIDTH = 1280;
const MIN_HEIGHT = 760;

/** Cửa sổ đủ rộng và cao để giữ phiếu trong một màn hình: chỉ bảng hạng mục và cột báo giá cuộn riêng. */
export function useGarageCaseFixedLayout(): boolean {
  const { width, height } = useViewport();
  return width >= MIN_WIDTH && height >= MIN_HEIGHT;
}
