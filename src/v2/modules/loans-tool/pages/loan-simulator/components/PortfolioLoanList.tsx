import React, { useEffect, useRef, useState } from "react";
import { PortfolioLoanItem } from "@/v2/core/loans";
import { PortfolioLoanCard } from "./PortfolioLoanCard";

export interface PortfolioLoanListProps {
  loans: PortfolioLoanItem[];
  onUpdateLoan: (id: string, patch: Partial<PortfolioLoanItem>) => void;
  onRemoveLoan: (id: string) => void;
  onToggleLoan: (id: string) => void;
}

export const PortfolioLoanList: React.FC<PortfolioLoanListProps> = ({
  loans,
  onUpdateLoan,
  onRemoveLoan,
  onToggleLoan,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(
    () => loans[loans.length - 1]?.id ?? null,
  );
  const prevLenRef = useRef(loans.length);

  useEffect(() => {
    if (loans.length > prevLenRef.current) {
      const newest = loans[loans.length - 1];
      if (newest) setExpandedId(newest.id);
    } else if (
      expandedId &&
      !loans.some((item) => item.id === expandedId) &&
      loans.length > 0
    ) {
      setExpandedId(loans[0].id);
    }
    prevLenRef.current = loans.length;
  }, [loans, expandedId]);

  const handleToggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-3">
      {loans.map((loan, idx) => (
        <PortfolioLoanCard
          key={loan.id}
          loan={loan}
          index={idx}
          totalLoans={loans.length}
          expanded={expandedId === loan.id}
          onToggleExpand={handleToggleExpand}
          onUpdate={onUpdateLoan}
          onRemove={onRemoveLoan}
          onToggle={onToggleLoan}
        />
      ))}
    </div>
  );
};
PortfolioLoanList.displayName = "PortfolioLoanList";
