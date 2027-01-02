import * as React from "react";
import type { ProcessGuideStepView } from "../../processGuideView.type";

interface ViewerInput {
  steps: ProcessGuideStepView[];
  stepId: string | null;
  onChange: (stepId: string | null) => void;
}

/**
 * Vị trí trong khung hướng dẫn: bước do trang giữ, thao tác do khung giữ. Một cặp Trước / Sau đi lần lượt
 * từng thao tác, hết thao tác thì sang bước kế bên.
 */
export function useProcessGuideViewer({
  steps,
  stepId,
  onChange,
}: ViewerInput) {
  const [picked, setPicked] = React.useState({ stepId, action: 0 });
  const index = steps.findIndex((step) => step.id === stepId);
  const step = steps[index];
  const action = step && picked.stepId === step.id ? picked.action : 0;

  const pickAction = (next: number) => setPicked({ stepId, action: next });
  const pickStep = (id: string, next = 0) => {
    setPicked({ stepId: id, action: next });
    if (id !== stepId) onChange(id);
  };

  const mover = (delta: 1 | -1) => {
    if (!step) return undefined;
    const inside = action + delta;
    if (inside >= 0 && inside < step.actions.length)
      return () => pickAction(inside);
    const neighbour = steps[index + delta];
    if (!neighbour) return undefined;
    const last = Math.max(neighbour.actions.length - 1, 0);
    return () => pickStep(neighbour.id, delta < 0 ? last : 0);
  };
  const previous = mover(-1);
  const next = mover(1);

  // Tải trước ảnh của cả bước để chuyển thao tác không chớp trắng
  React.useEffect(() => {
    for (const { src } of step?.shots ?? []) new Image().src = src;
  }, [step]);

  // Ảnh của thao tác đang xem
  const shot = step?.shots.find(
    ({ first, marks }) =>
      action + 1 >= first && action + 1 < first + marks.length,
  );

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowLeft") previous?.();
    if (event.key === "ArrowRight") next?.();
  };
  return {
    step,
    action,
    shot: shot ?? step?.shots[0],
    previous,
    next,
    pickAction,
    pickStep,
    onKeyDown,
  };
}
