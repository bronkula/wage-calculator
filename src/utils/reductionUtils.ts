// Utility for applying reductions step-by-step and optionally returning a breakdown
import type { Reduction } from "../components/Reductions/ReductionsSection";

export type ReductionBreakdownItem = {
    label: string;
    value: number;
    type: string;
};

/**
 * Applies reductions to a gross value, optionally returning a breakdown of each step.
 * @param gross The starting gross value
 * @param reductions The list of reductions
 * @param withBreakdown If true, returns a breakdown array; otherwise, just the net value
 */
export function applyReductionsDetailed(
    gross: number,
    reductions: Reduction[],
    withBreakdown: boolean = false,
): number | ReductionBreakdownItem[] {
    let value = gross;
    const breakdown: ReductionBreakdownItem[] = [
        { label: "Gross", value, type: "gross" },
    ];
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
                if (withBreakdown) {
                    breakdown.push({
                        label: `${r.label} (-${r.value}%)`,
                        value: before - value,
                        type,
                    });
                }
            });
        // Fixed
        reductions
            .filter((r) => r.type === type && r.mode === "fixed")
            .forEach((r) => {
                const before = value;
                value = value - r.value;
                if (withBreakdown) {
                    breakdown.push({
                        label: `${r.label} (-$${r.value})`,
                        value: before - value,
                        type,
                    });
                }
            });
        // Insert milestone after each type
        if (withBreakdown) {
            const milestoneLabel =
                type === "pretax"
                    ? "After Pre-tax"
                    : type === "tax"
                      ? "After Tax"
                      : "After Post-tax";
            const milestoneValue = value;
            const percentOfGross =
                gross > 0 ? (milestoneValue / gross) * 100 : 0;
            breakdown.push({
                label: `${milestoneLabel} (${(100 - percentOfGross).toFixed(2)}%)`,
                value: milestoneValue,
                type: `milestone-${type}`,
            });
        }
    });
    if (withBreakdown) {
        breakdown.push({ label: "Net Paycheck", value, type: "net" });
        return breakdown;
    }
    return value;
}
