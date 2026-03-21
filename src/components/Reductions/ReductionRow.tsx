import React from "react";

export type Reduction = {
    label: string;
    value: number;
    mode: "percent" | "fixed";
    type: "pretax" | "tax" | "posttax";
};

interface ReductionRowProps {
    label: string;
    reductions: Reduction[];
    summary: { percent: number; fixed: number };
}

const ReductionRow: React.FC<ReductionRowProps> = ({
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

export default ReductionRow;
