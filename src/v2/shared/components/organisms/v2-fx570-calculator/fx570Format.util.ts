export type Fx570Locale = "vi" | "en";

export function getFx570Separators(locale: Fx570Locale) {
  return locale === "en"
    ? { thousand: "," as const, decimal: "." as const }
    : { thousand: "." as const, decimal: "," as const };
}

function addThousandSeparators(intDigits: string, thousandSep: string): string {
  if (intDigits.length <= 3) return intDigits;
  return intDigits.replace(/\B(?=(\d{3})+(?!\d))/g, thousandSep);
}

function isGroupedThousands(text: string, sep: "." | ","): boolean {
  const parts = text.split(sep);
  if (parts.length <= 1) return false;
  return (
    /^\d{1,3}$/.test(parts[0] ?? "") &&
    parts.slice(1).every((p) => /^\d{3}$/.test(p))
  );
}

/**
 * Convert a single numeric literal token into canonical JS numeric string (`1234.56`)
 * respecting locale thousand/decimal separators while staying forgiving for pasted inputs.
 */
export function canonicalizeNumericToken(
  token: string,
  locale: Fx570Locale,
  strictLocaleSeparators = false,
): string {
  if (strictLocaleSeparators) {
    if (locale === "vi") {
      return token.replace(/\./g, "").replace(",", ".");
    }
    return token.replace(/,/g, "");
  }

  const hasDot = token.includes(".");
  const hasComma = token.includes(",");

  if (hasDot && hasComma) {
    const lastDot = token.lastIndexOf(".");
    const lastComma = token.lastIndexOf(",");
    if (lastComma > lastDot) {
      return token.replace(/\./g, "").replace(",", ".");
    }
    return token.replace(/,/g, "");
  }

  if (locale === "vi") {
    if (hasComma) {
      return token.replace(",", ".");
    }
    if (hasDot) {
      if (isGroupedThousands(token, ".")) {
        return token.replace(/\./g, "");
      }
      return token;
    }
    return token;
  }

  // locale === "en"
  if (hasComma) {
    if (isGroupedThousands(token, ",")) {
      return token.replace(/,/g, "");
    }
    return token.replace(",", ".");
  }
  return token;
}

/**
 * Format an expression string for display/input so every number token shows
 * thousand & decimal separators according to locale, preserving cursor position.
 */
export function formatFx570ExpressionWithCursor(
  rawExpr: string,
  rawCursorPos: number,
  locale: Fx570Locale,
  prevExpr?: string,
  strictLocaleSeparators = prevExpr !== undefined,
): { expression: string; cursorPos: number } {
  const { thousand, decimal } = getFx570Separators(locale);
  let working = rawExpr;
  const workingCursor = Math.max(0, Math.min(rawCursorPos, working.length));

  // If user typed a single `.` in VI locale while typing a decimal number, convert `.` -> `,`
  if (
    locale === "vi" &&
    prevExpr !== undefined &&
    working.length === prevExpr.length + 1 &&
    workingCursor > 0 &&
    working[workingCursor - 1] === "."
  ) {
    const before = working.slice(0, workingCursor - 1);
    const prevTokenMatch = before.match(/[0-9.,]+$/);
    const prevToken = prevTokenMatch?.[0] ?? "";
    if (!prevToken.includes(",")) {
      working =
        working.slice(0, workingCursor - 1) +
        "," +
        working.slice(workingCursor);
    }
  }

  // Count non-thousand-separator characters before cursor to restore caret reliably
  let nonSepBeforeCursor = 0;
  for (let i = 0; i < workingCursor; i++) {
    if (working[i] !== thousand) nonSepBeforeCursor++;
  }

  // Format numeric tokens (ignoring exponent digits after `e`/`E` like `1.5e-3`)
  const tokenRegex = /(?<![a-zA-Z0-9_])([0-9][0-9.,]*|[.,][0-9]+)/g;
  let formatted = "";
  let lastIndex = 0;

  for (const match of working.matchAll(tokenRegex)) {
    const idx = match.index ?? 0;
    const token = match[0];

    // Do not format digits immediately following scientific exponent `1e-3` or `2E+6`
    const prevChar = idx > 0 ? working[idx - 1] : "";
    const prevTwo = idx > 1 ? working.slice(idx - 2, idx) : "";
    const isExponent =
      prevChar === "e" ||
      prevChar === "E" ||
      ((prevChar === "+" || prevChar === "-") &&
        (prevTwo[0] === "e" || prevTwo[0] === "E") &&
        idx >= 3 &&
        /[0-9]/.test(working[idx - 3] ?? ""));

    formatted += working.slice(lastIndex, idx);
    lastIndex = idx + token.length;

    if (isExponent) {
      formatted += token;
      continue;
    }

    // If expression came from external paste/raw (no prevExpr), accept `.` decimal as `,` in VI
    let canonical = canonicalizeNumericToken(
      token,
      locale,
      strictLocaleSeparators,
    );
    if (token.endsWith(decimal) && !canonical.includes(".")) {
      canonical += ".";
    }
    // Preserve trailing `.` in EN or `,` in VI when user is mid-typing decimal
    const hasTrailingDecimal =
      token.endsWith(decimal) ||
      (prevExpr === undefined && locale === "vi" && token.endsWith("."));

    const [rawInt = "", rawFrac] = canonical.split(".");
    const cleanInt = rawInt.replace(/[^0-9]/g, "");
    const formattedInt = addThousandSeparators(cleanInt, thousand);

    if (rawFrac !== undefined) {
      formatted += `${formattedInt}${decimal}${rawFrac}`;
    } else if (hasTrailingDecimal) {
      formatted += `${formattedInt}${decimal}`;
    } else {
      formatted += formattedInt;
    }
  }

  formatted += working.slice(lastIndex);

  // Reconstruct cursor position from non-thousand-separator count
  let nextCursor = 0;
  let seen = 0;
  while (nextCursor < formatted.length && seen < nonSepBeforeCursor) {
    if (formatted[nextCursor] !== thousand) seen++;
    nextCursor++;
  }
  while (nextCursor < formatted.length && formatted[nextCursor] === thousand) {
    nextCursor++;
  }

  return {
    expression: formatted,
    cursorPos: Math.min(nextCursor, formatted.length),
  };
}

/**
 * Strip display thousand separators and convert locale decimals so the math engine
 * receives clean canonical expressions (`10.000 * 1,08` -> `10000 * 1.08`).
 */
export function normalizeFx570ExpressionForEval(
  expr: string,
  locale: Fx570Locale,
): string {
  // Replace `;` (2-arg function delimiter) with `,` AFTER normalizing numbers
  const placeholders: string[] = [];
  const withPlaceholders = expr.replace(/;/g, () => {
    const key = `__ARGSEP_${placeholders.length}__`;
    placeholders.push(",");
    return key;
  });

  // Also preserve `, ` (comma followed by space, e.g. `logBase(2, 8)`) as function arg separator
  const withArgCommaProtected = withPlaceholders.replace(/,\s+/g, () => {
    const key = `__ARGSEP_${placeholders.length}__`;
    placeholders.push(",");
    return key;
  });

  const tokenRegex = /(?<![a-zA-Z0-9_])([0-9][0-9.,]*|[.,][0-9]+)/g;
  const canonicalized = withArgCommaProtected.replace(tokenRegex, (token) =>
    canonicalizeNumericToken(token, locale),
  );

  let restored = canonicalized;
  placeholders.forEach((val, idx) => {
    restored = restored.replace(`__ARGSEP_${idx}__`, val);
  });
  return restored;
}
