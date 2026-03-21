import React from "react";
import LabelRow from "./LabelRow";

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
    <LabelRow label={label}>
        <input
            id={id}
            type="number"
            min={min}
            max={max}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
        />
    </LabelRow>
);

export default ScheduleInputRow;
