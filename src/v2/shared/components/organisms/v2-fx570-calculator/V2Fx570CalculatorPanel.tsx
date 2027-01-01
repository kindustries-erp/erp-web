import * as React from "react";
import { V2Divider, V2Stack } from "@/v2/shared/components/atoms";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { useV2Fx570CalculatorPanel } from "./V2Fx570CalculatorPanel.hook";
import { V2Fx570Display } from "./V2Fx570Display";
import { V2Fx570Keypad } from "./V2Fx570Keypad";
import { V2Fx570TapeLog } from "./V2Fx570TapeLog";

export const V2Fx570CalculatorPanel: React.FC = () => {
  const vm = useV2Fx570CalculatorPanel();
  const { isMobile } = useViewport();

  const tapeLogNode = (
    <V2Fx570TapeLog
      history={vm.history}
      hasTarget={Boolean(vm.activeTarget)}
      onReuseResult={vm.handleReuseResult}
      onRecalculate={vm.handleRecalculateEntry}
      onInsertToTarget={(raw) => vm.handleInsertToTarget(raw)}
      onUpdateNote={vm.updateEntryNote}
      onRemoveEntry={vm.removeEntry}
      onClearHistory={vm.clearHistory}
    />
  );

  const displayNode = (
    <V2Fx570Display
      inputRef={vm.inputRef}
      expression={vm.expression}
      cursorPos={vm.cursorPos}
      resultRaw={vm.resultRaw}
      resultFormatted={vm.resultFormatted}
      previewFormatted={vm.previewFormatted}
      errorCode={vm.errorCode}
      justEvaluated={vm.justEvaluated}
      angleMode={vm.angleMode}
      shiftActive={vm.shiftActive}
      keypadVisible={vm.keypadVisible}
      historyOpen={vm.historyOpen}
      historyCount={vm.history.length}
      ans={vm.ans}
      memory={vm.memory}
      copiedResult={vm.copiedResult}
      activeTarget={vm.activeTarget}
      insertedToTarget={vm.insertedToTarget}
      onChangeExpression={vm.handleChangeExpression}
      onSyncCursor={vm.setCursorPos}
      onCycleAngleMode={vm.cycleAngleMode}
      onToggleKeypad={vm.toggleKeypadVisible}
      onToggleHistory={vm.handleToggleHistory}
      onCopyResult={vm.handleCopyResult}
      onEvaluate={vm.handleEvaluate}
      onInsertToTarget={() => vm.handleInsertToTarget()}
      onInsertAndReturn={vm.handleInsertAndReturn}
      onRecallHistory={vm.handleRecallHistory}
      onClearTarget={vm.handleClearTarget}
    />
  );

  return (
    <div
      data-testid="v2-fx570-calculator-panel"
      className="flex flex-1 min-h-0 gap-2.5"
    >
      <V2Stack className="flex-1 min-w-0 min-h-0 gap-2.5 overflow-y-auto">
        {displayNode}
        {isMobile && vm.historyOpen ? (
          <div className="flex flex-col flex-1 min-h-0">{tapeLogNode}</div>
        ) : (
          vm.keypadVisible && (
            <V2Fx570Keypad
              shiftActive={vm.shiftActive}
              onPressKey={vm.handlePressKey}
            />
          )
        )}
      </V2Stack>

      {!isMobile && vm.historyOpen && (
        <>
          <V2Divider orientation="vertical" className="h-auto self-stretch" />
          <div
            data-testid="fx570-right-history-wing"
            className="w-[270px] shrink-0 flex flex-col min-h-0"
          >
            {tapeLogNode}
          </div>
        </>
      )}
    </div>
  );
};

V2Fx570CalculatorPanel.displayName = "V2Fx570CalculatorPanel";
