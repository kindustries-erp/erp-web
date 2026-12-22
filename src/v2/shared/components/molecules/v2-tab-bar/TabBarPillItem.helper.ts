import { V2TabBarVariant, type V2TabBarPillVariant } from "./V2TabBar.type";

export const PILL_DOT_COLORS: Record<string, string> = {
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
  primary: "bg-primary",
};

export function getPillIconColorCls(params: {
  variant: V2TabBarPillVariant;
  isActive: boolean;
  hasSlidingRule: boolean;
}): string {
  const { variant, isActive, hasSlidingRule } = params;
  const isHeader = variant === V2TabBarVariant.HEADER;
  const isBtnGroup = variant === V2TabBarVariant.BUTTON_GROUP;

  if (hasSlidingRule) {
    if (isActive) {
      return isHeader
        ? "text-[color:var(--tab-pill-active-fg,#ffffff)]"
        : "text-primary";
    }
    return isHeader
      ? "text-[color:var(--tab-pill-inactive-fg,var(--muted-fg))] group-hover:text-[color:var(--tab-pill-hover-fg,var(--foreground))]"
      : "text-muted-fg";
  }

  if (isBtnGroup) {
    return isActive
      ? "text-primary-fg dark:text-teal-200"
      : "text-slate-500 dark:text-slate-400";
  }
  return isActive
    ? "text-slate-900 dark:text-teal-300"
    : "text-slate-400 dark:text-slate-400";
}

export function getPillContainerCls(params: {
  variant: V2TabBarPillVariant;
  isActive: boolean;
  compact: boolean;
  isPinned: boolean;
  forceActiveBg?: boolean;
}): string {
  const { variant, isActive, compact, isPinned, forceActiveBg } = params;

  if (variant === V2TabBarVariant.HEADER) {
    const sizeCls = compact
      ? isPinned
        ? "h-6 w-6 px-0 justify-center text-[11px]"
        : "h-6 px-2.5 py-0 text-[11px]"
      : isPinned
        ? "h-7 w-7 px-0 justify-center text-xs"
        : "h-7 px-3 py-0 text-xs";

    const activeBgCls = forceActiveBg
      ? "bg-[color:var(--tab-pill-active-bg,#0f172a)] border border-[color:var(--tab-pill-active-border,transparent)] shadow-[var(--tab-pill-active-shadow,0_1px_2px_rgba(15,23,42,0.08))] hover:bg-[color:var(--tab-pill-active-bg,#0f172a)] transition-none"
      : "bg-transparent hover:bg-transparent transition-colors duration-150";

    return isActive
      ? `relative z-10 ${sizeCls} rounded-md font-semibold text-[color:var(--tab-pill-active-fg,#ffffff)] ${activeBgCls} hover:text-[color:var(--tab-pill-active-fg,#ffffff)]`
      : `relative z-10 ${sizeCls} rounded-md font-medium text-[color:var(--tab-pill-inactive-fg,var(--muted-fg))] hover:text-[color:var(--tab-pill-hover-fg,var(--foreground))] hover:bg-[color:var(--tab-pill-hover-bg,var(--surface-hover))] transition-colors duration-150`;
  }

  if (variant === V2TabBarVariant.BUTTON_GROUP) {
    return isActive
      ? "h-7 px-3 rounded-md text-xs font-semibold border bg-primary text-primary-fg border-primary shadow-xs dark:bg-teal-500/20 dark:border-teal-500/40 dark:text-teal-300 hover:bg-primary/90 hover:text-primary-fg"
      : "h-7 px-3 rounded-md text-xs font-medium border border-transparent bg-transparent text-slate-700 dark:text-slate-400 hover:bg-transparent hover:text-foreground dark:hover:text-slate-200";
  }

  return isActive
    ? "text-foreground font-semibold"
    : "text-muted-fg font-medium hover:text-foreground";
}

export function getPillBadgeCls(
  variant: V2TabBarPillVariant,
  isActive: boolean,
): string {
  if (variant === V2TabBarVariant.HEADER) {
    return isActive
      ? "bg-[color:color-mix(in_srgb,var(--tab-pill-active-fg,var(--primary-fg))_18%,transparent)] text-[color:var(--tab-pill-active-fg,var(--primary-fg))]"
      : "bg-muted text-muted-foreground border border-border/50 dark:border-white/[0.08]";
  }

  if (variant === V2TabBarVariant.BUTTON_GROUP) {
    return isActive
      ? "bg-primary-fg/20 text-primary-fg dark:bg-teal-500/30 dark:text-teal-200 font-bold"
      : "bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 font-medium border border-slate-200/60 dark:border-white/[0.08]";
  }

  return isActive
    ? "bg-teal-600 text-white font-bold dark:bg-teal-500/25 dark:text-teal-200"
    : "bg-slate-300/60 text-slate-700 font-medium dark:bg-white/[0.08] dark:text-slate-300";
}
