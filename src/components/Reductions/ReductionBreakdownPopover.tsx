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
    // Track cumulative reduction for milestones
    //
    // For subgrid, milestones will span the grid and show extra info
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
                        // Find all reductions since last milestone
                        let milestoneReduction = 0;
                        let j = i - 1;
                        while (
                            j >= 0 &&
                            !breakdown[j].type.startsWith("milestone-") &&
                            breakdown[j].type !== "gross"
                        ) {
                            milestoneReduction += breakdown[j].value;
                            j--;
                        }
                        const milestoneNet = row.value;
                        //
                        return (
                            <div key={i} className="milestone-row">
                                <div className="label">{row.label}</div>
                                <div className="amount">
                                    {toMoney(milestoneReduction)}
                                </div>
                                <div className="net">
                                    {toMoney(milestoneNet)}
                                </div>
                            </div>
                        );
                    }
                    // For normal rows, show label, amount, and net so far (empty)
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
