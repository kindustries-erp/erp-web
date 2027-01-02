import * as React from "react";
import { V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { ProcessGuideStepView } from "../../processGuideView.type";

/** Ví dụ bằng số và trường hợp hay gặp của một bước; không có thì không hiện gì. */
export const ProcessGuideStepFacts: React.FC<
  Pick<ProcessGuideStepView, "example" | "cases"> & {
    /** Một câu nêu bối cảnh của ví dụ. */
    exampleNote?: string;
  }
> = ({ example, cases = [], exampleNote }) => {
  const { t } = useV2Translation();
  return (
    <>
      {example && (
        <section className="space-y-1.5 rounded-md border border-dashed border-border bg-muted p-3">
          <V2Text as="h3" weight="semibold">
            {t("v2.processGuide.example")}
          </V2Text>
          {exampleNote && (
            <V2Text as="p" color="muted">
              {exampleNote}
            </V2Text>
          )}
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {example.head.map((cell, i) => (
                  <th
                    key={cell}
                    scope="col"
                    className={cn(
                      "py-1.5 font-medium",
                      i ? "pl-2 text-right" : "text-left",
                    )}
                  >
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {example.rows.map((row) => (
                <tr key={row[0]} className="border-b border-border">
                  {row.map((cell, i) => (
                    <td
                      key={example.head[i]}
                      className={cn(
                        "py-1.5",
                        i > 0 && "pl-2 text-right tabular-nums",
                      )}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      {cases.length > 0 && (
        <section className="space-y-1.5 border-t border-border pt-3">
          <V2Text as="h3" weight="semibold">
            {t("v2.processGuide.cases")}
          </V2Text>
          <ul className="list-disc space-y-1.5 pl-4">
            {cases.map((item) => (
              <li key={item}>
                <V2Text as="span">{item}</V2Text>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
};
ProcessGuideStepFacts.displayName = "ProcessGuideStepFacts";
