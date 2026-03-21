import React from "react";
import "./TypeRadioGroup.css";
import { wageTypes } from "../data/wageData";

interface TypeRadioGroupProps {
    type: string;
    onTypeChange: (value: string) => void;
}

const TypeRadioGroup: React.FC<TypeRadioGroupProps> = ({
    type,
    onTypeChange,
}) => (
    <div className="wage-type">
        {Object.entries(wageTypes).map(([value, label]) => (
            <button
                key={value}
                type="button"
                className={`${type === value ? "selected" : ""}`}
                title={label}
                onClick={() => onTypeChange(value)}
            >
                {value.charAt(0).toUpperCase()}
            </button>
        ))}
    </div>
);

export default TypeRadioGroup;
