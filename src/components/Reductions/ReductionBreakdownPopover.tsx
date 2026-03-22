import React from "react";
import { toMoney } from "../../utils/wageUtils";
import {
    applyReductionsDetailed,
    type ReductionBreakdownItem,
} from "../../utils/reductionUtils";
import type { Reduction } from "./ReductionsSection";

interface ReductionBreakdownPopoverProps {
    gross: number;
    reductions: Reduction[];
}

const ReductionBreakdownPopover: React.FC<ReductionBreakdownPopoverProps> = ({
    gross,
    reductions,
}) => {
    const breakdown = applyReductionsDetailed(
        gross,
        reductions,
        true,
    ) as ReductionBreakdownItem[];
    return (
        <div className="popover">
            <button
                onClick={() =>
                    (
                        document.getElementById(
                            "reduction-breakdown-popover",
                        ) as any
                    )?.hidePopover?.()
                }
                className="close"
                aria-label="Close"
            >
                ×
            </button>
            <h3>Paycheck Reduction Breakdown</h3>
            <div className="breakdown-grid">
                <div className="breakdown-header">Item</div>
                <div className="breakdown-header amount">Amount</div>
                {breakdown.map((row, i) => {
                    if (row.type.startsWith("milestone-")) {
                        return (
                            <div key={i} className="milestone">
                                {row.label}: {toMoney(row.value)}
                            </div>
                        );
                    }
                    return [
                        <div key={i + "-label"}>{row.label}</div>,
                        <div key={i + "-amount"} className="amount">
                            {row.type === "gross" || row.type === "net"
                                ? toMoney(row.value)
                                : `-${toMoney(row.value)}`}
                        </div>,
                    ];
                })}
            </div>
        </div>
    );
};

export default ReductionBreakdownPopover;
