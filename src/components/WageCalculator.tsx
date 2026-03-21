import WageRow from "./WageRow";
import React, { useState } from "react";
import "./WageCalculator.css";
import TypeRadioGroup from "./TypeRadioGroup";
import ScheduleInputRow from "./ScheduleInputRow";
import {
    defaultType,
    defaultMainAmount,
    defaultWages,
    DEFAULT_HOURS_PER_DAY,
    DEFAULT_DAYS_PER_WEEK,
    DEFAULT_WEEKS_PER_YEAR,
} from "../data/wageData";
import { calculateWages, toMoney } from "../utils/wageUtils";

const WageCalculator: React.FC = () => {
    const [type, setType] = useState(defaultType);
    const [mainAmount, setMainAmount] = useState(defaultMainAmount);
    const [hoursPerDay, setHoursPerDay] = useState(DEFAULT_HOURS_PER_DAY);
    const [daysPerWeek, setDaysPerWeek] = useState(DEFAULT_DAYS_PER_WEEK);
    const [weeksPerYear, setWeeksPerYear] = useState(DEFAULT_WEEKS_PER_YEAR);
    const [wages, setWages] = useState(defaultWages);
    // Reductions state: now supports type (pretax/posttax), mode (percent/fixed), and value
    type Reduction = {
        label: string;
        value: number;
        mode: "percent" | "fixed";
        type: "pretax" | "posttax";
    };
    const [reductions, setReductions] = useState<Reduction[]>([
        { label: "Federal Tax", value: 20, mode: "percent", type: "pretax" },
        { label: "401k", value: 100, mode: "fixed", type: "pretax" },
        { label: "Insurance", value: 50, mode: "fixed", type: "posttax" },
    ]);
    const [customReductionLabel, setCustomReductionLabel] = useState("");
    const [customReductionValue, setCustomReductionValue] = useState("");
    const [customReductionMode, setCustomReductionMode] = useState<
        "percent" | "fixed"
    >("percent");
    const [customReductionType, setCustomReductionType] = useState<
        "pretax" | "posttax"
    >("pretax");

    React.useEffect(() => {
        if (type !== "input") {
            setWages(
                calculateWages(
                    mainAmount,
                    type,
                    hoursPerDay,
                    daysPerWeek,
                    weeksPerYear,
                ),
            );
        }
    }, [mainAmount, type, hoursPerDay, daysPerWeek, weeksPerYear]);

    // Split reductions by type
    const pretaxReductions = reductions.filter((r) => r.type === "pretax");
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

    // Calculate net wages after reductions
    const netWages = Object.fromEntries(
        Object.entries(wages).map(([key, value]) => {
            const afterPretax = applyReductions(value, pretaxReductions);
            const afterPosttax = applyReductions(
                afterPretax,
                posttaxReductions,
            );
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
        setReductions([
            ...reductions,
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

    // (Removed duplicate/legacy reduction handlers)

    const handleMainAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setMainAmount(Number(e.target.value));
    };

    const handleTypeChange = (value: string) => {
        setType(value);
    };

    return (
        <div className="wage-calculator">
            <div className="card">
                <h2>Wage Calculator</h2>
                <form>
                    <div className="row main-amount">
                        <input
                            type="number"
                            value={mainAmount}
                            onChange={handleMainAmountChange}
                            disabled={type === "input"}
                        />
                    </div>
                    <div className="row split">
                        <label>Type</label>
                        <TypeRadioGroup
                            type={type}
                            onTypeChange={handleTypeChange}
                        />
                    </div>

                    <WageRow label="Hourly" value={toMoney(wages.hourly)} />
                    <WageRow label="Daily" value={toMoney(wages.daily)} />
                    <WageRow label="Weekly" value={toMoney(wages.weekly)} />
                    <WageRow label="Monthly" value={toMoney(wages.monthly)} />
                    <WageRow label="Yearly" value={toMoney(wages.yearly)} />
                </form>
            </div>
            {/* Work Schedule Card Section */}
            <div className="card">
                <h3>Work Schedule</h3>
                <ScheduleInputRow
                    id="hoursPerDay"
                    label="Hours per day"
                    min={1}
                    max={24}
                    value={hoursPerDay}
                    onChange={setHoursPerDay}
                />
                <ScheduleInputRow
                    id="daysPerWeek"
                    label="Days per week"
                    min={1}
                    max={7}
                    value={daysPerWeek}
                    onChange={setDaysPerWeek}
                />
                <ScheduleInputRow
                    id="weeksPerYear"
                    label="Weeks per year"
                    min={1}
                    max={54}
                    value={weeksPerYear}
                    onChange={setWeeksPerYear}
                />
            </div>
            {/* Reductions Card Section */}
            <div className="card">
                <h3>Reductions (Taxes, 401k, Insurance, etc.)</h3>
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
                        onChange={(e) =>
                            setCustomReductionLabel(e.target.value)
                        }
                        style={{ width: "20%" }}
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
                                e.target.value as "pretax" | "posttax",
                            )
                        }
                    >
                        <option value="pretax">Pre-tax</option>
                        <option value="posttax">Post-tax</option>
                    </select>
                    <button type="submit">Add</button>
                </form>
                <div style={{ marginTop: 12 }}>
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
                                        <option value="posttax">
                                            Post-tax
                                        </option>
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
                    <div
                        style={{ color: "#555", fontSize: 13, marginBottom: 8 }}
                    >
                        Total: {pretaxSummary.percent}% + ${pretaxSummary.fixed}
                    </div>
                </div>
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
                                        <option value="posttax">
                                            Post-tax
                                        </option>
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
                    <div
                        style={{ color: "#555", fontSize: 13, marginBottom: 8 }}
                    >
                        Total: {posttaxSummary.percent}% + $
                        {posttaxSummary.fixed}
                    </div>
                </div>
                <div style={{ marginTop: 12, fontWeight: "bold" }}>
                    Net Wages After All Reductions:
                </div>
                <div style={{ marginTop: 12 }}>
                    <WageRow
                        label="Net Hourly"
                        value={toMoney(netWages.hourly)}
                    />
                    <WageRow
                        label="Net Daily"
                        value={toMoney(netWages.daily)}
                    />
                    <WageRow
                        label="Net Weekly"
                        value={toMoney(netWages.weekly)}
                    />
                    <WageRow
                        label="Net Monthly"
                        value={toMoney(netWages.monthly)}
                    />
                    <WageRow
                        label="Net Yearly"
                        value={toMoney(netWages.yearly)}
                    />
                </div>
            </div>
        </div>
    );
};

export default WageCalculator;
