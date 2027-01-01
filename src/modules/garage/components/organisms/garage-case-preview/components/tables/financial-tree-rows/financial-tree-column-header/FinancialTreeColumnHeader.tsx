import React from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/shared/utils";
import {
  FINANCIAL_TREE_COLUMNS,
  FINANCIAL_TREE_GRID,
} from "../FinancialTree.columns";

/** Tiêu đề cột của các dòng đối soát; điện thoại thì nhãn nằm trong từng dòng. */
export function FinancialTreeColumnHeader() {
  const { t } = useTranslation(["garage", "common"]);
  return (
    <div
      className={cn(
        FINANCIAL_TREE_GRID,
        "hidden md:grid px-3 py-1.5 bg-muted/40 border-b border-border/60 text-[11px] font-semibold text-muted-foreground",
      )}
    >
      {FINANCIAL_TREE_COLUMNS.map(({ id, key, label }) => (
        <div key={id} className={id === "amount" ? "text-right" : undefined}>
          {t(key, label)}
        </div>
      ))}
    </div>
  );
}
