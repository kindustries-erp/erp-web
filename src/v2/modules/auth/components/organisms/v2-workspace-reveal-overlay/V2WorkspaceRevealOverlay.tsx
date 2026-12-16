import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

export interface V2WorkspaceRevealOverlayProps {
  onComplete: () => void;
}

/**
 * Lớp chuyển cảnh Depth Unlock + Blueprint Scanline (non-blocking):
 * - Khung kính ghost login đẩy camera nhẹ (scale 1 -> 1.1, blur 0 -> 10px)
 * - Tia sáng blueprint 1.5px quét dọc màn hình khi workspace khóa vào tiêu điểm
 */
export const V2WorkspaceRevealOverlay: React.FC<
  V2WorkspaceRevealOverlayProps
> = ({ onComplete }) => {
  const prefersReducedMotion = useReducedMotion();
  const completedRef = React.useRef(false);

  const finish = React.useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  }, [onComplete]);

  React.useEffect(() => {
    const timer = window.setTimeout(finish, prefersReducedMotion ? 180 : 1450);
    return () => window.clearTimeout(timer);
  }, [finish, prefersReducedMotion]);

  return (
    <motion.div
      data-testid="v2-workspace-reveal-overlay"
      aria-hidden="true"
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{
        delay: prefersReducedMotion ? 0 : 0.75,
        duration: prefersReducedMotion ? 0.16 : 0.55,
        ease: "easeOut",
      }}
      className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
    >
      {/* Ghost login glass card: đẩy camera xuyên qua lớp kính vào không gian ERP */}
      {!prefersReducedMotion && (
        <motion.div
          data-testid="v2-workspace-reveal-glass"
          initial={{ opacity: 0.78, scale: 1, filter: "blur(0px)" }}
          animate={{ opacity: 0, scale: 1.1, filter: "blur(10px)" }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          className="mx-4 h-[360px] w-full max-w-[420px] rounded-2xl border border-border/60 bg-surface/65 shadow-[var(--card-shadow)] backdrop-blur-md"
        />
      )}

      {/* Tia blueprint 1.5px quét từ trên xuống khi workspace vào tiêu điểm */}
      {!prefersReducedMotion && (
        <motion.div
          data-testid="v2-workspace-reveal-scanline"
          initial={{ y: "-50vh", opacity: 0 }}
          animate={{ y: "50vh", opacity: [0, 0.9, 0] }}
          transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-primary/70 to-transparent shadow-[0_0_16px_2px_color-mix(in_srgb,var(--primary)_40%,transparent)]"
        />
      )}
    </motion.div>
  );
};

V2WorkspaceRevealOverlay.displayName = "V2WorkspaceRevealOverlay";
