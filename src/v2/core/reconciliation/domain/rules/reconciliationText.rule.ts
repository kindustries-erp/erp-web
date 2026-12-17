export type ReconciliationTranslate = (
  key: string,
  vars?: Record<string, unknown>,
) => string;

type Translate = (
  key: string,
  options?: { defaultValue?: string; [k: string]: unknown },
) => string;

/**
 * Chữ của họ reconciliation theo phạm vi module: tìm `<scope>.<key>` trước, thiếu thì dùng
 * `v2.reconciliation.<key>`. Không có phạm vi thì dùng chữ chung.
 */
export function scopedReconciliationText(
  t: Translate,
  scope?: string,
): ReconciliationTranslate {
  return (key, vars) => {
    const base = t(`v2.reconciliation.${key}`, vars);
    return scope ? t(`${scope}.${key}`, { ...vars, defaultValue: base }) : base;
  };
}
