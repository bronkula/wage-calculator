import React from "react";

interface ScheduleInputRowProps {
    id: string;
    label: string;
    min: number;
    max: number;
    value: number;
    onChange: (value: number) => void;
}

const ScheduleInputRow: React.FC<ScheduleInputRowProps> = ({
    id,
    label,
    min,
    max,
    value,
    onChange,
}) => (
    <div className="row split condensed">
        <label htmlFor={id}>{label}</label>
        <input
            id={id}
            type="number"
            min={min}
            max={max}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
        />
    </div>
);

export default ScheduleInputRow;
