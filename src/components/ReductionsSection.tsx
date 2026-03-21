// ...existing code...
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
    // Modal state
    const [showModal, setShowModal] = React.useState(false);
    // Local state for new reduction form (inside modal)
    const [customReductionLabel, setCustomReductionLabel] = React.useState("");
    const [customReductionValue, setCustomReductionValue] = React.useState("");
    const [customReductionMode, setCustomReductionMode] = React.useState<
        "percent" | "fixed"
    >("percent");
    const [customReductionType, setCustomReductionType] = React.useState<
        "pretax" | "tax" | "posttax"
    >("pretax");

    // Handlers for editing reductions in modal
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

    return (
        <>
            {/* Summary grid */}
            <table
                style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    marginBottom: 12,
                }}
            >
                <thead>
                    <tr style={{ background: "#f5f5f5" }}>
                        <th style={{ textAlign: "left", padding: 6 }}>Type</th>
                        <th style={{ textAlign: "left", padding: 6 }}>
                            Reductions
                        </th>
                        <th style={{ textAlign: "left", padding: 6 }}>Total</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td style={{ padding: 6 }}>Pre-tax</td>
                        <td style={{ padding: 6 }}>
                            {pretaxReductions.length === 0 ? (
                                <span style={{ color: "#888" }}>None</span>
                            ) : (
                                pretaxReductions.map((r, i) => (
                                    <div key={i}>
                                        {r.label} (
                                        {r.mode === "percent"
                                            ? `${r.value}%`
                                            : `$${r.value}`}
                                        )
                                    </div>
                                ))
                            )}
                        </td>
                        <td style={{ padding: 6 }}>
                            {pretaxSummary.percent}% + ${pretaxSummary.fixed}
                        </td>
                    </tr>
                    <tr>
                        <td style={{ padding: 6 }}>Tax</td>
                        <td style={{ padding: 6 }}>
                            {taxReductions.length === 0 ? (
                                <span style={{ color: "#888" }}>None</span>
                            ) : (
                                taxReductions.map((r, i) => (
                                    <div key={i}>
                                        {r.label} (
                                        {r.mode === "percent"
                                            ? `${r.value}%`
                                            : `$${r.value}`}
                                        )
                                    </div>
                                ))
                            )}
                        </td>
                        <td style={{ padding: 6 }}>
                            {taxSummary.percent}% + ${taxSummary.fixed}
                        </td>
                    </tr>
                    <tr>
                        <td style={{ padding: 6 }}>Post-tax</td>
                        <td style={{ padding: 6 }}>
                            {posttaxReductions.length === 0 ? (
                                <span style={{ color: "#888" }}>None</span>
                            ) : (
                                posttaxReductions.map((r, i) => (
                                    <div key={i}>
                                        {r.label} (
                                        {r.mode === "percent"
                                            ? `${r.value}%`
                                            : `$${r.value}`}
                                        )
                                    </div>
                                ))
                            )}
                        </td>
                        <td style={{ padding: 6 }}>
                            {posttaxSummary.percent}% + ${posttaxSummary.fixed}
                        </td>
                    </tr>
                </tbody>
            </table>
            <button
                onClick={() => setShowModal(true)}
                style={{ marginBottom: 16 }}
            >
                Edit Reductions
            </button>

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

            {/* Modal Popover for editing reductions */}
            {showModal && (
                <div
                    style={{
                        position: "fixed",
                        top: 0,
                        left: 0,
                        width: "100vw",
                        height: "100vh",
                        background: "rgba(0,0,0,0.3)",
                        zIndex: 1000,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    <div
                        style={{
                            background: "#fff",
                            borderRadius: 8,
                            padding: 24,
                            minWidth: 340,
                            maxWidth: 420,
                            boxShadow: "0 2px 16px rgba(0,0,0,0.15)",
                            position: "relative",
                        }}
                    >
                        <button
                            onClick={() => setShowModal(false)}
                            style={{
                                position: "absolute",
                                top: 8,
                                right: 8,
                                fontSize: 18,
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                            }}
                            aria-label="Close"
                        >
                            ×
                        </button>
                        <h3>Edit Reductions</h3>
                        <form
                            onSubmit={handleAddReduction}
                            style={{
                                display: "flex",
                                flexWrap: "wrap",
                                gap: 8,
                                alignItems: "center",
                                marginBottom: 16,
                            }}
                        >
                            <input
                                type="text"
                                placeholder="Label (e.g. 401k)"
                                value={customReductionLabel}
                                onChange={(e) =>
                                    setCustomReductionLabel(e.target.value)
                                }
                                style={{ width: "40%" }}
                            />
                            <input
                                type="number"
                                placeholder="Value"
                                min="0"
                                value={customReductionValue}
                                onChange={(e) =>
                                    setCustomReductionValue(e.target.value)
                                }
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
                                        e.target.value as
                                            | "pretax"
                                            | "tax"
                                            | "posttax",
                                    )
                                }
                            >
                                <option value="pretax">Pre-tax</option>
                                <option value="tax">Tax</option>
                                <option value="posttax">Post-tax</option>
                            </select>
                            <button type="submit">Add</button>
                        </form>
                        {/* Editable list of reductions */}
                        <div style={{ maxHeight: 220, overflowY: "auto" }}>
                            {reductions.length === 0 && (
                                <div style={{ color: "#888" }}>
                                    No reductions added.
                                </div>
                            )}
                            {reductions.map((r, idx) => (
                                <div
                                    key={idx}
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 6,
                                        marginBottom: 6,
                                    }}
                                >
                                    <input
                                        type="text"
                                        value={r.label}
                                        onChange={(e) =>
                                            handleReductionChange(
                                                idx,
                                                "label",
                                                e.target.value,
                                            )
                                        }
                                        style={{ width: 90 }}
                                    />
                                    <input
                                        type="number"
                                        min="0"
                                        value={r.value}
                                        onChange={(e) =>
                                            handleReductionChange(
                                                idx,
                                                "value",
                                                e.target.value,
                                            )
                                        }
                                        style={{ width: 60 }}
                                    />
                                    <select
                                        value={r.mode}
                                        onChange={(e) =>
                                            handleReductionChange(
                                                idx,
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
                                                idx,
                                                "type",
                                                e.target.value,
                                            )
                                        }
                                    >
                                        <option value="pretax">Pre-tax</option>
                                        <option value="tax">Tax</option>
                                        <option value="posttax">
                                            Post-tax
                                        </option>
                                    </select>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleRemoveReduction(idx)
                                        }
                                        style={{ marginLeft: 4 }}
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default ReductionsSection;
