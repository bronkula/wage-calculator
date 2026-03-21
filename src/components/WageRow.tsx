import React from "react";

interface WageRowProps {
    label: string;
    value: string;
}

const WageRow: React.FC<WageRowProps> = ({ label, value }) => (
    <div className="wage-calculator__row">
        <label>{label}</label>
        <input
            type="text"
            value={value}
            readOnly
            className="money-output"
            style={{ textAlign: "right" }}
        />
    </div>
);

export default WageRow;
