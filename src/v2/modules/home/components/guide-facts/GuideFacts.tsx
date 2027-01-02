import * as React from "react";
import { V2Panel, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GuideFlowText } from "../../data/guides/guide.type";

/** Ví dụ bằng số và các trường hợp hay gặp của một lưu đồ. */
export const GuideFacts: React.FC<Pick<GuideFlowText, "example" | "cases">> = ({
  example,
  cases,
}) => {
  const { t } = useV2Translation();
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {example && (
        <V2Panel title={t("v2.home.process.guide.example")}>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {example.head.map((cell, i) => (
                  <th
                    key={cell}
                    scope="col"
                    className={`py-1.5 font-medium ${i ? "text-right" : "text-left"}`}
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
                      className={`py-1.5 ${i ? "text-right tabular-nums" : ""}`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </V2Panel>
      )}
      <V2Panel
        title={t("v2.home.process.guide.cases")}
        className={example ? undefined : "lg:col-span-2"}
      >
        <ul className="list-disc space-y-1.5 pl-4">
          {cases.map((item) => (
            <li key={item}>
              <V2Text as="span">{item}</V2Text>
            </li>
          ))}
        </ul>
      </V2Panel>
    </div>
  );
};
GuideFacts.displayName = "GuideFacts";
