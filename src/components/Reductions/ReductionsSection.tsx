// ...existing code...
import React from "react";
import WageRow from "../WageRow";
import { toMoney } from "../../utils/wageUtils";
import "./ReductionsSection.css";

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

import { useWageCalculator } from "../../context/WageCalculatorContext";

const ReductionsSection: React.FC<ReductionsSectionProps> = ({
    wages,
    reductions,
    setReductions,
}) => {
    const { paySchedule, setPaySchedule } = useWageCalculator();
    // No modal state needed with popover API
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
        <div className="reductions">
            <div className="aligned-right">
                <button popoverTarget="reductions-popover" className="btn">
                    Edit Reductions
                </button>
            </div>
            {/* CSS Grid summary for reductions */}
            <div className="grid">
                <div className="header">Type</div>
                <div className="header">Reductions</div>
                <div className="header">Total</div>
                {[
                    {
                        label: "Pre-tax",
                        reductions: pretaxReductions,
                        summary: pretaxSummary,
                    },
                    {
                        label: "Tax",
                        reductions: taxReductions,
                        summary: taxSummary,
                    },
                    {
                        label: "Post-tax",
                        reductions: posttaxReductions,
                        summary: posttaxSummary,
                    },
                ].map((row) => (
                    <React.Fragment key={row.label}>
                        <div>{row.label}</div>
                        <div>
                            {row.reductions.length === 0 ? (
                                <span className="none">None</span>
                            ) : (
                                row.reductions.map((r, i) => (
                                    <div key={i}>{r.label}</div>
                                ))
                            )}
                        </div>
                        <div>
                            {row.summary.percent}% + ${row.summary.fixed}
                        </div>
                    </React.Fragment>
                ))}
            </div>

            {/* Pay Schedule Selection */}
            <div style={{ margin: "1em 0" }}>
                <label style={{ fontWeight: 500, marginRight: 8 }}>
                    Pay Schedule:
                </label>
                <label>
                    <input
                        type="radio"
                        name="paySchedule"
                        value="biweekly"
                        checked={paySchedule === "biweekly"}
                        onChange={() => setPaySchedule("biweekly")}
                    />
                    Every Two Weeks
                </label>
                <label style={{ marginLeft: 16 }}>
                    <input
                        type="radio"
                        name="paySchedule"
                        value="semimonthly"
                        checked={paySchedule === "semimonthly"}
                        onChange={() => setPaySchedule("semimonthly")}
                    />
                    Twice Monthly
                </label>
            </div>
            <div>Net Wages After All Reductions:</div>
            <div>
                {/* Net Per Paycheck Calculation */}
                {(() => {
                    let perPaycheck = 0;
                    let label = "Net Per Paycheck";
                    if (paySchedule === "biweekly") {
                        // 26 paychecks per year
                        perPaycheck = netWages.yearly / 26;
                        label = "Net Per Paycheck (Every Two Weeks)";
                    } else if (paySchedule === "semimonthly") {
                        // 24 paychecks per year
                        perPaycheck = netWages.yearly / 24;
                        label = "Net Per Paycheck (Twice Monthly)";
                    }
                    return (
                        <WageRow label={label} value={toMoney(perPaycheck)} />
                    );
                })()}
                <WageRow
                    label="Net Monthly"
                    value={toMoney(netWages.monthly)}
                />
                <WageRow label="Net Yearly" value={toMoney(netWages.yearly)} />
            </div>

            {/* Popover for editing reductions (native HTML popover API) */}
            <div id="reductions-popover" popover="auto" className="popover">
                <button
                    onClick={() =>
                        (
                            document.getElementById("reductions-popover") as any
                        )?.hidePopover?.()
                    }
                    className="close"
                    aria-label="Close"
                >
                    ×
                </button>
                <h3>Edit Reductions</h3>
                <form onSubmit={handleAddReduction} className="edit-list">
                    <input
                        type="text"
                        placeholder="Label (e.g. 401k)"
                        value={customReductionLabel}
                        onChange={(e) =>
                            setCustomReductionLabel(e.target.value)
                        }
                    />
                    <input
                        type="number"
                        placeholder="Value"
                        min="0"
                        value={customReductionValue}
                        onChange={(e) =>
                            setCustomReductionValue(e.target.value)
                        }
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
                    <button type="submit">+</button>
                </form>
                {/* Editable list of reductions */}
                <div className="edit-list">
                    {reductions.length === 0 && (
                        <div className="none">No reductions added.</div>
                    )}
                    {reductions.map((r, idx) => (
                        <>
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
                                <option value="posttax">Post-tax</option>
                            </select>
                            <button
                                type="button"
                                onClick={() => handleRemoveReduction(idx)}
                                className="edit-remove"
                            >
                                &times;
                            </button>
                        </>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ReductionsSection;
