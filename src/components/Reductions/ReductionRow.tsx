import React from "react";

import type { Reduction } from "./ReductionsSection";

interface ReductionSummaryRowProps {
    label: string;
    reductions: Reduction[];
    summary: { percent: number; fixed: number };
}

const ReductionSummaryRow: React.FC<ReductionSummaryRowProps> = ({
    label,
    reductions,
    summary,
}) => (
    <>
        <div>{label}</div>
        <div>
            {reductions.length === 0 ? (
                <span className="none">None</span>
            ) : (
                reductions.map((r, i) => (
                    <div key={i}>
                        {r.label} (
                        {r.mode === "percent" ? `${r.value}%` : `$${r.value}`})
                    </div>
                ))
            )}
        </div>
        <div>
            {summary.percent}% + ${summary.fixed}
        </div>
    </>
);

export default ReductionSummaryRow;

// Editable row for reductions (for edit list)
export interface EditableReductionRowProps {
    reduction: Reduction;
    idx: number;
    onChange: (idx: number, field: string, value: string) => void;
    onRemove: (idx: number) => void;
}

export const EditableReductionRow: React.FC<EditableReductionRowProps> = ({
    reduction,
    idx,
    onChange,
    onRemove,
}) => (
    <>
        <input
            type="text"
            value={reduction.label}
            onChange={(e) => onChange(idx, "label", e.target.value)}
        />
        <input
            type="number"
            min="0"
            value={reduction.value}
            onChange={(e) => onChange(idx, "value", e.target.value)}
        />
        <select
            value={reduction.mode}
            onChange={(e) => onChange(idx, "mode", e.target.value)}
        >
            <option value="percent">%</option>
            <option value="fixed">$</option>
        </select>
        <select
            value={reduction.type}
            onChange={(e) => onChange(idx, "type", e.target.value)}
        >
            <option value="pretax">Pre-tax</option>
            <option value="tax">Tax</option>
            <option value="posttax">Post-tax</option>
        </select>
        <button
            type="button"
            onClick={() => onRemove(idx)}
            className="edit-remove"
        >
            &times;
        </button>
    </>
);
