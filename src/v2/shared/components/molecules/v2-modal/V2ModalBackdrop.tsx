import * as React from "react";
import { RemoveScroll } from "react-remove-scroll";
import { DialogPortal } from "@/v2/shared/ui/dialog";
import { MODAL_OVERLAY_CLASS } from "@/v2/shared/ui/floating-surface";
import { cn } from "@/v2/shared/utils/cn";

interface V2ModalBackdropProps {
  open: boolean;
  /** Máy tính nổi đang mở: lớp phủ vẽ tại chỗ để không che máy tính, trang nền cuộn được. */
  released: boolean;
  className?: string;
  contentRef: React.RefObject<HTMLElement | null>;
  backdropRef: React.RefObject<HTMLDivElement>;
  onDismiss: () => void;
}

/** Lớp phủ của V2Modal. Chỉ bấm vào đây mới tính là bấm ra ngoài. */
export const V2ModalBackdrop: React.FC<V2ModalBackdropProps> = ({
  open,
  released,
  className,
  contentRef,
  backdropRef,
  onDismiss,
}) => {
  const overlayClass = cn("fixed inset-0 z-50", MODAL_OVERLAY_CLASS, className);

  return (
    <>
      {open && released && (
        <div
          aria-hidden="true"
          data-v2-modal-floating-backdrop
          onClick={onDismiss}
          className={overlayClass}
        />
      )}
      {/* Luôn giữ trong portal, chỉ ẩn đi: gắn lại sau sẽ nằm trên hộp thoại vì cùng z-index */}
      <DialogPortal>
        {/* forwardProps ghi đè ref của phần tử con nên ref đặt ở đây */}
        <RemoveScroll
          ref={backdropRef}
          forwardProps
          allowPinchZoom
          enabled={open && !released}
          shards={[contentRef]}
        >
          <div
            aria-hidden="true"
            data-v2-modal-backdrop
            data-state={open ? "open" : "closed"}
            onClick={onDismiss}
            className={cn(
              overlayClass,
              "pointer-events-auto data-[state=open]:animate-in data-[state=closed]:animate-out",
              "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
              released && "hidden",
            )}
          />
        </RemoveScroll>
      </DialogPortal>
    </>
  );
};
