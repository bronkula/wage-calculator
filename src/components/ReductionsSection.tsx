import React from "react";
import WageRow from "./WageRow";
import { toMoney } from "../utils/wageUtils";

type Reduction = {
    label: string;
    value: number;
    mode: "percent" | "fixed";
    type: "pretax" | "tax" | "posttax";
};

interface ReductionsSectionProps {
    wages: Record<string, number>;
    reductions: Reduction[];
    setReductions: React.Dispatch<React.SetStateAction<Reduction[]>>;
}

const ReductionsSection: React.FC<ReductionsSectionProps> = ({
    wages,
    reductions,
    setReductions,
}) => {
    // Local state for new reduction form
    const [customReductionLabel, setCustomReductionLabel] = React.useState("");
    const [customReductionValue, setCustomReductionValue] = React.useState("");
    const [customReductionMode, setCustomReductionMode] = React.useState<
        "percent" | "fixed"
    >("percent");
    const [customReductionType, setCustomReductionType] = React.useState<
        "pretax" | "tax" | "posttax"
    >("pretax");

    // Split reductions by type
    const pretaxReductions = reductions.filter((r) => r.type === "pretax");
    const taxReductions = reductions.filter((r) => r.type === "tax");
    const posttaxReductions = reductions.filter((r) => r.type === "posttax");

    // Helper to apply reductions to a wage value
    function applyReductions(base: number, reductionsArr: Reduction[]) {
        let value = base;
        // Apply percent reductions first, then fixed
        reductionsArr.forEach((r) => {
            if (r.mode === "percent") {
                value = value * (1 - r.value / 100);
            }
        });
        reductionsArr.forEach((r) => {
            if (r.mode === "fixed") {
                value = value - r.value;
            }
        });
        return value;
    }

    // Calculate net wages after reductions, applying taxReductions between pretax and posttax
    const netWages = Object.fromEntries(
        Object.entries(wages).map(([key, value]) => {
            const afterPretax = applyReductions(value, pretaxReductions);
            const afterTax = applyReductions(afterPretax, taxReductions);
            const afterPosttax = applyReductions(afterTax, posttaxReductions);
            return [key, afterPosttax];
        }),
    );

    // Calculate total reduction summary for display
    function getReductionSummary(reductionsArr: Reduction[]) {
        const percent = reductionsArr
            .filter((r) => r.mode === "percent")
            .reduce((sum, r) => sum + r.value, 0);
        const fixed = reductionsArr
            .filter((r) => r.mode === "fixed")
            .reduce((sum, r) => sum + r.value, 0);
        return { percent, fixed };
    }
    const pretaxSummary = getReductionSummary(pretaxReductions);
    const taxSummary = getReductionSummary(taxReductions);
    const posttaxSummary = getReductionSummary(posttaxReductions);

    // Handlers
    const handleReductionChange = (
        idx: number,
        field: string,
        value: string,
    ) => {
        setReductions((reductions) =>
            reductions.map((r, i) =>
                i === idx
                    ? {
                          ...r,
                          [field]: field === "value" ? Number(value) : value,
                      }
                    : r,
            ),
        );
    };

    const handleRemoveReduction = (idx: number) => {
        setReductions((reductions) => reductions.filter((_, i) => i !== idx));
    };

    const handleAddReduction = (e: React.FormEvent) => {
        e.preventDefault();
        if (!customReductionLabel.trim() || isNaN(Number(customReductionValue)))
            return;
        setReductions((prev) => [
            ...prev,
            {
                label: customReductionLabel.trim(),
                value: Number(customReductionValue),
                mode: customReductionMode,
                type: customReductionType,
            },
        ]);
        setCustomReductionLabel("");
        setCustomReductionValue("");
        setCustomReductionMode("percent");
        setCustomReductionType("pretax");
    };

    return (
        <>
            <form
                onSubmit={handleAddReduction}
                className="reduction-form"
                style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 8,
                    alignItems: "center",
                }}
            >
                <input
                    type="text"
                    placeholder="Label (e.g. 401k)"
                    value={customReductionLabel}
                    onChange={(e) => setCustomReductionLabel(e.target.value)}
                    style={{ width: "20%" }}
                />
                <input
                    type="number"
                    placeholder="Value"
                    min="0"
                    value={customReductionValue}
                    onChange={(e) => setCustomReductionValue(e.target.value)}
                    style={{ width: 80 }}
                />
                <select
                    value={customReductionMode}
                    onChange={(e) =>
                        setCustomReductionMode(
                            e.target.value as "percent" | "fixed",
                        )
                    }
                >
                    <option value="percent">%</option>
                    <option value="fixed">$</option>
                </select>
                <select
                    value={customReductionType}
                    onChange={(e) =>
                        setCustomReductionType(
                            e.target.value as "pretax" | "tax" | "posttax",
                        )
                    }
                >
                    <option value="pretax">Pre-tax</option>
                    <option value="tax">Tax</option>
                    <option value="posttax">Post-tax</option>
                </select>
                <button type="submit">Add</button>
            </form>
            <div style={{ marginTop: 12 }}>
                {/* Pre-tax Reductions */}
                <strong>Pre-tax Reductions</strong>
                <ul style={{ listStyle: "none", padding: 0 }}>
                    {pretaxReductions.length === 0 && (
                        <li style={{ color: "#888" }}>None</li>
                    )}
                    {pretaxReductions.map((r) => {
                        const globalIdx = reductions.findIndex(
                            (rr) => rr === r,
                        );
                        return (
                            <li
                                key={globalIdx}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    marginBottom: 4,
                                }}
                            >
                                <span style={{ flex: 1 }}>{r.label}</span>
                                <input
                                    type="number"
                                    min="0"
                                    value={r.value}
                                    onChange={(e) =>
                                        handleReductionChange(
                                            globalIdx,
                                            "value",
                                            e.target.value,
                                        )
                                    }
                                    style={{ width: 80, marginRight: 4 }}
                                />
                                <select
                                    value={r.mode}
                                    onChange={(e) =>
                                        handleReductionChange(
                                            globalIdx,
                                            "mode",
                                            e.target.value,
                                        )
                                    }
                                >
                                    <option value="percent">%</option>
                                    <option value="fixed">$</option>
                                </select>
                                <select
                                    value={r.type}
                                    onChange={(e) =>
                                        handleReductionChange(
                                            globalIdx,
                                            "type",
                                            e.target.value,
                                        )
                                    }
                                >
                                    <option value="pretax">Pre-tax</option>
                                    <option value="tax">Tax</option>
                                    <option value="posttax">Post-tax</option>
                                </select>
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleRemoveReduction(globalIdx)
                                    }
                                    style={{ marginLeft: 8 }}
                                >
                                    Remove
                                </button>
                            </li>
                        );
                    })}
                </ul>
                <div style={{ color: "#555", fontSize: 13, marginBottom: 8 }}>
                    Total: {pretaxSummary.percent}% + ${pretaxSummary.fixed}
                </div>
            </div>
            {/* Tax Reductions */}
            <div style={{ marginTop: 12 }}>
                <strong>Tax Reductions</strong>
                <ul style={{ listStyle: "none", padding: 0 }}>
                    {taxReductions.length === 0 && (
                        <li style={{ color: "#888" }}>None</li>
                    )}
                    {taxReductions.map((r) => {
                        const globalIdx = reductions.findIndex(
                            (rr) => rr === r,
                        );
                        return (
                            <li
                                key={globalIdx}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    marginBottom: 4,
                                }}
                            >
                                <span style={{ flex: 1 }}>{r.label}</span>
                                <input
                                    type="number"
                                    min="0"
                                    value={r.value}
                                    onChange={(e) =>
                                        handleReductionChange(
                                            globalIdx,
                                            "value",
                                            e.target.value,
                                        )
                                    }
                                    style={{ width: 80, marginRight: 4 }}
                                />
                                <select
                                    value={r.mode}
                                    onChange={(e) =>
                                        handleReductionChange(
                                            globalIdx,
                                            "mode",
                                            e.target.value,
                                        )
                                    }
                                >
                                    <option value="percent">%</option>
                                    <option value="fixed">$</option>
                                </select>
                                <select
                                    value={r.type}
                                    onChange={(e) =>
                                        handleReductionChange(
                                            globalIdx,
                                            "type",
                                            e.target.value,
                                        )
                                    }
                                >
                                    <option value="pretax">Pre-tax</option>
                                    <option value="tax">Tax</option>
                                    <option value="posttax">Post-tax</option>
                                </select>
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleRemoveReduction(globalIdx)
                                    }
                                    style={{ marginLeft: 8 }}
                                >
                                    Remove
                                </button>
                            </li>
                        );
                    })}
                </ul>
                <div style={{ color: "#555", fontSize: 13, marginBottom: 8 }}>
                    Total: {taxSummary.percent}% + ${taxSummary.fixed}
                </div>
            </div>
            {/* Post-tax Reductions */}
            <div style={{ marginTop: 12 }}>
                <strong>Post-tax Reductions</strong>
                <ul style={{ listStyle: "none", padding: 0 }}>
                    {posttaxReductions.length === 0 && (
                        <li style={{ color: "#888" }}>None</li>
                    )}
                    {posttaxReductions.map((r) => {
                        const globalIdx = reductions.findIndex(
                            (rr) => rr === r,
                        );
                        return (
                            <li
                                key={globalIdx}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    marginBottom: 4,
                                }}
                            >
                                <span style={{ flex: 1 }}>{r.label}</span>
                                <input
                                    type="number"
                                    min="0"
                                    value={r.value}
                                    onChange={(e) =>
                                        handleReductionChange(
                                            globalIdx,
                                            "value",
                                            e.target.value,
                                        )
                                    }
                                    style={{ width: 80, marginRight: 4 }}
                                />
                                <select
                                    value={r.mode}
                                    onChange={(e) =>
                                        handleReductionChange(
                                            globalIdx,
                                            "mode",
                                            e.target.value,
                                        )
                                    }
                                >
                                    <option value="percent">%</option>
                                    <option value="fixed">$</option>
                                </select>
                                <select
                                    value={r.type}
                                    onChange={(e) =>
                                        handleReductionChange(
                                            globalIdx,
                                            "type",
                                            e.target.value,
                                        )
                                    }
                                >
                                    <option value="pretax">Pre-tax</option>
                                    <option value="tax">Tax</option>
                                    <option value="posttax">Post-tax</option>
                                </select>
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleRemoveReduction(globalIdx)
                                    }
                                    style={{ marginLeft: 8 }}
                                >
                                    Remove
                                </button>
                            </li>
                        );
                    })}
                </ul>
                <div style={{ color: "#555", fontSize: 13, marginBottom: 8 }}>
                    Total: {posttaxSummary.percent}% + ${posttaxSummary.fixed}
                </div>
            </div>
            <div style={{ marginTop: 12, fontWeight: "bold" }}>
                Net Wages After All Reductions:
            </div>
            <div style={{ marginTop: 12 }}>
                <WageRow label="Net Hourly" value={toMoney(netWages.hourly)} />
                <WageRow label="Net Daily" value={toMoney(netWages.daily)} />
                <WageRow label="Net Weekly" value={toMoney(netWages.weekly)} />
                <WageRow
                    label="Net Monthly"
                    value={toMoney(netWages.monthly)}
                />
                <WageRow label="Net Yearly" value={toMoney(netWages.yearly)} />
            </div>
        </>
    );
};

export default ReductionsSection;
