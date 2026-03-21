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
        {wageTypes.map((t) => (
            <button
                key={t.value}
                type="button"
                className={`${type === t.value ? "selected" : ""}`}
                title={t.label}
                onClick={() => onTypeChange(t.value)}
            >
                {t.value.charAt(0).toUpperCase()}
            </button>
        ))}
    </div>
);

export default TypeRadioGroup;
