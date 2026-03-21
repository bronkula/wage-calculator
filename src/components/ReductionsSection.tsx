// ...existing code...
import React from "react";
import WageRow from "./WageRow";
import { toMoney } from "../utils/wageUtils";
import "./ReductionsSection.css";

type Reduction = {
    label: string;
    value: number;
    return (<>
        <div className="reductions-section-root">
            {/* CSS Grid summary for reductions */}
            <div className="grid">
                <div className="header">Type</div>
                <div className="header">Reductions</div>
                <div className="header">Total</div>
                {/* Pre-tax row */}
                <div>Pre-tax</div>
                <div>
                    {pretaxReductions.length === 0 ? (
                        <span className="none">None</span>
                    ) : (
                        pretaxReductions.map((r, i) => (
                            <div key={i}>
                                {r.label} ({r.mode === "percent" ? `${r.value}%` : `$${r.value}`})
                            </div>
                        ))
                    )}
                </div>
                <div>{pretaxSummary.percent}% + ${pretaxSummary.fixed}</div>
                {/* Tax row */}
                <div>Tax</div>
                <div>
                    {taxReductions.length === 0 ? (
                        <span className="none">None</span>
                    ) : (
                        taxReductions.map((r, i) => (
                            <div key={i}>
                                {r.label} ({r.mode === "percent" ? `${r.value}%` : `$${r.value}`})
                            </div>
                        ))
                    )}
                </div>
                <div>{taxSummary.percent}% + ${taxSummary.fixed}</div>
                {/* Post-tax row */}
                <div>Post-tax</div>
                <div>
                    {posttaxReductions.length === 0 ? (
                        <span className="none">None</span>
                    ) : (
                        posttaxReductions.map((r, i) => (
                            <div key={i}>
                                {r.label} ({r.mode === "percent" ? `${r.value}%` : `$${r.value}`})
                            </div>
                        ))
                    )}
                </div>
                <div>{posttaxSummary.percent}% + ${posttaxSummary.fixed}</div>
            </div>
            <button
                popoverTarget="reductions-popover"
                className="edit-btn"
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
                <WageRow label="Net Monthly" value={toMoney(netWages.monthly)} />
                <WageRow label="Net Yearly" value={toMoney(netWages.yearly)} />
            </div>

            {/* Popover for editing reductions (native HTML popover API) */}
            <div
                id="reductions-popover"
                popover="manual"
                className="popover"
            >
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
                <form
                    onSubmit={handleAddReduction}
                    className="form"
                >
                    <input
                        type="text"
                        placeholder="Label (e.g. 401k)"
                        value={customReductionLabel}
                        onChange={(e) => setCustomReductionLabel(e.target.value)}
                        style={{ width: "40%" }}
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
                        onChange={(e) => setCustomReductionMode(e.target.value as "percent" | "fixed")}
                    >
                        <option value="percent">%</option>
                        <option value="fixed">$</option>
                    </select>
                    <select
                        value={customReductionType}
                        onChange={(e) => setCustomReductionType(e.target.value as "pretax" | "tax" | "posttax")}
                    >
                        <option value="pretax">Pre-tax</option>
                        <option value="tax">Tax</option>
                        <option value="posttax">Post-tax</option>
                    </select>
                    <button type="submit">Add</button>
                </form>
                {/* Editable list of reductions */}
                <div className="edit-list">
                    {reductions.length === 0 && (
                        <div className="none">
                            No reductions added.
                        </div>
                    )}
                    {reductions.map((r, idx) => (
                        <div key={idx} className="edit-row">
                            <input
                                type="text"
                                value={r.label}
                                onChange={(e) => handleReductionChange(idx, "label", e.target.value)}
                                style={{ width: 90 }}
                            />
                            <input
                                type="number"
                                min="0"
                                value={r.value}
                                onChange={(e) => handleReductionChange(idx, "value", e.target.value)}
                                style={{ width: 60 }}
                            />
                            <select
                                value={r.mode}
                                onChange={(e) => handleReductionChange(idx, "mode", e.target.value)}
                            >
                                <option value="percent">%</option>
                                <option value="fixed">$</option>
                            </select>
                            <select
                                value={r.type}
                                onChange={(e) => handleReductionChange(idx, "type", e.target.value)}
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
                                Remove
                            </button>
                        </div>
                    ))}
                </div>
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

            {/* Popover for editing reductions (native HTML popover API) */}
            <div
                id="reductions-popover"
                popover="manual"
                className="popover"
            >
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
                <form
                    onSubmit={handleAddReduction}
                    className="form"
                >
                    <input
                        type="text"
                        placeholder="Label (e.g. 401k)"
                        value={customReductionLabel}
                        onChange={(e) => setCustomReductionLabel(e.target.value)}
                        style={{ width: "40%" }}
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
                                onChange={(e) => setCustomReductionMode(e.target.value as "percent" | "fixed")}
                            >
                                <option value="percent">%</option>
                                <option value="fixed">$</option>
                            </select>
                            <select
                                value={customReductionType}
                                onChange={(e) => setCustomReductionType(e.target.value as "pretax" | "tax" | "posttax")}
                            >
                                <option value="pretax">Pre-tax</option>
                                <option value="tax">Tax</option>
                                <option value="posttax">Post-tax</option>
                            </select>
                            <button type="submit">Add</button>
                        </form>
                        {/* Editable list of reductions */}
                        <div className="edit-list">
                            {reductions.length === 0 && (
                                <div className="none">
                                    No reductions added.
                                </div>
                            )}
                            {reductions.map((r, idx) => (
                                <div key={idx} className="edit-row">
                                    <input
                                        type="text"
                                        value={r.label}
                                        onChange={(e) => handleReductionChange(idx, "label", e.target.value)}
                                        style={{ width: 90 }}
                                    />
                                    <input
                                        type="number"
                                        min="0"
                                        value={r.value}
                                        onChange={(e) => handleReductionChange(idx, "value", e.target.value)}
                                        style={{ width: 60 }}
                                    />
                                    <select
                                        value={r.mode}
                                        onChange={(e) => handleReductionChange(idx, "mode", e.target.value)}
                                    >
                                        <option value="percent">%</option>
                                        <option value="fixed">$</option>
                                    </select>
                                    <select
                                        value={r.type}
                                        onChange={(e) => handleReductionChange(idx, "type", e.target.value)}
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
                                        Remove
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ReductionsSection;
