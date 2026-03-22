// ...existing code...

import React from "react";
import { toMoney, getNetPerPaycheck } from "../../utils/wageUtils";
import "./ReductionsSection.css";
import { EditableReductionRow } from "./ReductionRow";
import ReductionForm from "./ReductionForm";
import ReductionBreakdownPopover from "./ReductionBreakdownPopover";

export type Reduction = {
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

    // Single state object for form
    const [customReductionForm, setCustomReductionForm] = React.useState({
        label: "",
        value: "",
        mode: "percent" as "percent" | "fixed",
        type: "pretax" as "pretax" | "tax" | "posttax",
    });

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
        const { label, value, mode, type } = customReductionForm;
        if (!label.trim() || isNaN(Number(value))) return;
        setReductions((prev) => [
            ...prev,
            {
                label: label.trim(),
                value: Number(value),
                mode,
                type,
            },
        ]);
        setCustomReductionForm({
            label: "",
            value: "",
            mode: "percent",
            type: "pretax",
        });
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
            <div className="row split">
                <button
                    popoverTarget="reduction-breakdown-popover"
                    className="btn"
                    style={{ marginRight: 8 }}
                >
                    Show Paycheck Breakdown
                </button>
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
            <div className="row split">
                <label style={{ fontWeight: 500, marginRight: 8 }}>
                    Pay Schedule:
                </label>
                <select
                    value={paySchedule}
                    onChange={(e) =>
                        setPaySchedule(
                            e.target.value as "biweekly" | "semimonthly",
                        )
                    }
                    style={{ marginLeft: 8 }}
                >
                    <option value="biweekly">Every Two Weeks</option>
                    <option value="semimonthly">Twice Monthly</option>
                </select>
            </div>
            {/* Popover for paycheck reduction breakdown */}
            <div id="reduction-breakdown-popover" popover="auto">
                <ReductionBreakdownPopover
                    gross={
                        wages.yearly / (paySchedule === "biweekly" ? 26 : 24)
                    }
                    reductions={reductions}
                    paySchedule={paySchedule}
                />
            </div>
            <div style={{ marginTop: "1em" }}>
                <div className="net-grid">
                    <div className="header-cell">Period</div>
                    <div className="header-cell">Gross</div>
                    <div className="header-cell">Reduction</div>
                    <div className="header-cell">Net</div>

                    {/* Paycheck row */}
                    <div>Paycheck</div>
                    <div className="money-cell">
                        {toMoney(
                            wages.yearly /
                                (paySchedule === "biweekly" ? 26 : 24),
                        )}
                    </div>
                    <div className="money-cell">
                        {toMoney(
                            wages.yearly /
                                (paySchedule === "biweekly" ? 26 : 24) -
                                getNetPerPaycheck(netWages.yearly, paySchedule),
                        )}
                    </div>
                    <div className="money-cell">
                        {toMoney(
                            getNetPerPaycheck(netWages.yearly, paySchedule),
                        )}
                    </div>

                    {/* Monthly row */}
                    <div>Monthly</div>
                    <div className="money-cell">{toMoney(wages.monthly)}</div>
                    <div className="money-cell">
                        {toMoney(wages.monthly - netWages.monthly)}
                    </div>
                    <div className="money-cell">
                        {toMoney(netWages.monthly)}
                    </div>

                    {/* Yearly row */}
                    <div>Yearly</div>
                    <div className="money-cell">{toMoney(wages.yearly)}</div>
                    <div className="money-cell">
                        {toMoney(wages.yearly - netWages.yearly)}
                    </div>
                    <div className="money-cell">{toMoney(netWages.yearly)}</div>
                </div>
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
                <ReductionForm
                    form={customReductionForm}
                    setForm={setCustomReductionForm}
                    onAdd={handleAddReduction}
                />
                {/* Editable list of reductions */}
                <div className="edit-list">
                    {reductions.length === 0 && (
                        <div className="none">No reductions added.</div>
                    )}
                    {reductions.map((r, idx) => (
                        <EditableReductionRow
                            key={idx}
                            reduction={r}
                            idx={idx}
                            onChange={handleReductionChange}
                            onRemove={handleRemoveReduction}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ReductionsSection;
