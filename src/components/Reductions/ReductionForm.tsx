import React from "react";

interface ReductionFormProps {
    form: {
        label: string;
        value: string;
        mode: "percent" | "fixed";
        type: "pretax" | "tax" | "posttax";
    };
    setForm: React.Dispatch<
        React.SetStateAction<{
            label: string;
            value: string;
            mode: "percent" | "fixed";
            type: "pretax" | "tax" | "posttax";
        }>
    >;
    onAdd: (e: React.FormEvent) => void;
}

const ReductionForm: React.FC<ReductionFormProps> = ({
    form,
    setForm,
    onAdd,
}) => (
    <form onSubmit={onAdd} className="edit-list">
        <input
            type="text"
            placeholder="Label (e.g. 401k)"
            value={form.label}
            onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
        />
        <input
            type="number"
            placeholder="Value"
            min="0"
            value={form.value}
            onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))}
        />
        <select
            value={form.mode}
            onChange={(e) =>
                setForm((f) => ({ ...f, mode: e.target.value as any }))
            }
        >
            <option value="percent">%</option>
            <option value="fixed">$</option>
        </select>
        <select
            value={form.type}
            onChange={(e) =>
                setForm((f) => ({ ...f, type: e.target.value as any }))
            }
        >
            <option value="pretax">Pre-tax</option>
            <option value="tax">Tax</option>
            <option value="posttax">Post-tax</option>
        </select>
        <button type="submit">+</button>
    </form>
);

export default ReductionForm;
