import { useWorkflowThemeContext } from "./useWorkflowTheme";

/** Vòng số thứ tự thao tác ở góc thẻ. */
export function WorkflowCardStep({ value }: { value: number }) {
  const { step } = useWorkflowThemeContext();
  return (
    <div
      style={{
        position: "absolute",
        top: -12,
        left: -12,
        width: 24,
        height: 24,
        borderRadius: "50%",
        backgroundColor: step.background,
        color: step.text,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 12,
        fontWeight: 700,
        border: `2px solid ${step.ring}`,
      }}
    >
      {value}
    </div>
  );
}
