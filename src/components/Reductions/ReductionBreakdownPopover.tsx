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
            <table style={{ width: "100%", marginTop: 12 }}>
                <thead>
                    <tr>
                        <th style={{ textAlign: "left" }}>Item</th>
                        <th style={{ textAlign: "right" }}>Amount</th>
                    </tr>
                </thead>
                <tbody>
                    {breakdown.map((row, i) => (
                        <tr key={i}>
                            <td>{row.label}</td>
                            <td style={{ textAlign: "right" }}>
                                {row.type === "gross"
                                    ? toMoney(row.value)
                                    : row.type === "net"
                                      ? toMoney(row.value)
                                      : `-${toMoney(row.value)}`}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ReductionBreakdownPopover;
