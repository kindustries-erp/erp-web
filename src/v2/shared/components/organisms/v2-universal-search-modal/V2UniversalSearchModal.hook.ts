import React, {
  useState,
  useMemo,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { normalizeSearchText } from "@/v2/shared/components/molecules/v2-combobox";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import { copyTextToClipboard } from "@/v2/shared/components/atoms/v2-copy-button/V2CopyButton.helper";
import { openFx570Calculator } from "@/v2/shared/utils/fx570Launcher";
import { evaluateFx570Expression } from "@/v2/shared/components/organisms/v2-fx570-calculator/fx570Engine";
import { evaluateCalculatorExpression } from "./V2UniversalSearchCalculator.util";
import type { V2SearchItem } from "./V2UniversalSearchModal.type";

const FX570_KEYWORDS = [
  "fx570",
  "fx-570",
  "casio",
  "may tinh",
  "calculator",
  "calc",
];
const SCIENTIFIC_HINT_PATTERN =
  /(?:sin|cos|tan|log|ln|sqrt|cbrt|ncr|npr|\^|!|π)/i;

interface UseV2UniversalSearchOptions {
  items: V2SearchItem[];
  open: boolean;
  onClose: () => void;
  onSelect: (item: V2SearchItem) => void;
}

export function useV2UniversalSearch({
  items,
  open,
  onClose,
  onSelect,
}: UseV2UniversalSearchOptions) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedCalculator, setCopiedCalculator] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const locale = useV2LocaleStore((s) => s.locale);
  const { t } = useV2Translation();

  const calculatorItem = useMemo<V2SearchItem | null>(() => {
    const calc = evaluateCalculatorExpression(query, locale);
    if (calc) {
      return {
        id: "__calculator_result__",
        title: `= ${calc.formattedValue}`,
        section: "calculator",
        calculatorValue: calc.rawValue,
        calculatorExpression: calc.expression,
      };
    }

    const trimmed = query.trim();
    if (!trimmed) return null;

    if (SCIENTIFIC_HINT_PATTERN.test(trimmed)) {
      const sci = evaluateFx570Expression(trimmed, { locale });
      if (sci.ok) {
        return {
          id: "__calculator_result__",
          title: `= ${sci.formattedValue}`,
          section: "calculator",
          calculatorValue: sci.rawValue,
          calculatorExpression: sci.expression,
        };
      }
    }

    const norm = normalizeSearchText(trimmed);
    const matchesKeyword = FX570_KEYWORDS.some((kw) => norm.includes(kw));
    if (matchesKeyword) {
      return {
        id: "__calculator_launcher__",
        title: t(
          "v2.universalSearch.openFx570Title",
          "Mở máy tính khoa học Casio fx-570ES",
        ),
        section: "calculator",
        calculatorActionOnly: true,
      };
    }

    return null;
  }, [query, locale, t]);

  const results = useMemo(() => {
    const raw = query.trim();
    if (!raw) return items;
    const sq = normalizeSearchText(raw);
    const terms = sq.split(/\s+/).filter(Boolean);

    const filtered = items.filter((item) => {
      const titleNorm = normalizeSearchText(item.title);
      const categoryNorm = item.category
        ? normalizeSearchText(item.category)
        : "";
      const groupNorm = item.group ? normalizeSearchText(item.group) : "";
      const keywordsNorm = item.keywords
        ? item.keywords.map(normalizeSearchText).join(" ")
        : "";

      const searchableBlob = `${titleNorm} ${categoryNorm} ${groupNorm} ${keywordsNorm}`;
      return terms.every((term) => searchableBlob.includes(term));
    });

    return calculatorItem ? [calculatorItem, ...filtered] : filtered;
  }, [query, items, calculatorItem]);

  useEffect(() => {
    setSelectedIndex(0);
    setCopiedCalculator(false);
  }, [query]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [open]);

  const handleOpenFloatingCalculator = useCallback(
    (item?: V2SearchItem) => {
      openFx570Calculator(item?.calculatorExpression, {
        title: t("v2.fx570Calculator.title", "CASIO fx-570ES"),
      });
      onClose();
    },
    [onClose, t],
  );

  const handleSelect = useCallback(
    (item: V2SearchItem) => {
      if (item.section === "calculator" && item.calculatorActionOnly) {
        handleOpenFloatingCalculator(item);
        return;
      }
      if (item.section === "calculator" && item.calculatorValue !== undefined) {
        void copyTextToClipboard(item.calculatorValue).then((copied) => {
          if (!copied) return;
          setCopiedCalculator(true);
          if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
          copyTimerRef.current = setTimeout(
            () => setCopiedCalculator(false),
            1500,
          );
        });
        return;
      }
      onSelect(item);
      onClose();
    },
    [onSelect, onClose, handleOpenFloatingCalculator],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (results.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % results.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex(
          (prev) => (prev - 1 + results.length) % results.length,
        );
      } else if (e.key === "Enter") {
        e.preventDefault();
        const selected = results[selectedIndex];
        if (!selected) return;
        if ((e.ctrlKey || e.metaKey) && selected.section === "calculator") {
          handleOpenFloatingCalculator(selected);
          return;
        }
        handleSelect(selected);
      }
    },
    [results, selectedIndex, handleSelect, handleOpenFloatingCalculator],
  );

  return {
    query,
    setQuery,
    results,
    selectedIndex,
    setSelectedIndex,
    handleKeyDown,
    handleSelect,
    onOpenFloatingCalculator: handleOpenFloatingCalculator,
    copiedCalculator,
    inputRef,
  };
}
