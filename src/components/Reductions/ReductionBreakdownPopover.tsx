import React from "react";
import { toMoney, getNetPerPaycheck } from "../../utils/wageUtils";
import type { Reduction } from "./ReductionsSection";

interface ReductionBreakdownPopoverProps {
    gross: number;
    reductions: Reduction[];
    paySchedule: "biweekly" | "semimonthly";
}

// Helper to apply reductions and track each step
function getReductionBreakdown(
    gross: number,
    reductions: Reduction[],
): Array<{ label: string; value: number; type: string }> {
    let value = gross;
    const breakdown: Array<{ label: string; value: number; type: string }> = [
        { label: "Gross", value, type: "gross" },
    ];
    // Group by type
    const types: ("pretax" | "tax" | "posttax")[] = [
        "pretax",
        "tax",
        "posttax",
    ];
    types.forEach((type) => {
        // Percent first
        reductions
            .filter((r) => r.type === type && r.mode === "percent")
            .forEach((r) => {
                const before = value;
                value = value * (1 - r.value / 100);
                breakdown.push({
                    label: `${r.label} (-${r.value}%)`,
                    value: before - value,
                    type,
                });
            });
        // Fixed
        reductions
            .filter((r) => r.type === type && r.mode === "fixed")
            .forEach((r) => {
                const before = value;
                value = value - r.value;
                breakdown.push({
                    label: `${r.label} (-$${r.value})`,
                    value: before - value,
                    type,
                });
            });
    });
    breakdown.push({ label: "Net Paycheck", value, type: "net" });
    return breakdown;
}

const ReductionBreakdownPopover: React.FC<ReductionBreakdownPopoverProps> = ({
    gross,
    reductions,
    paySchedule,
}) => {
    const breakdown = getReductionBreakdown(gross, reductions);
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
