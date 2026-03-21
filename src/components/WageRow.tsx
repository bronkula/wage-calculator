import React from "react";
import "./WageRow.css";

interface WageRowProps {
    label: string;
    value: string;
}

const WageRow: React.FC<WageRowProps> = ({ label, value }) => (
    <div className="row split condensed">
        <label>{label}</label>
        <div>{value}</div>
    </div>
);

export default WageRow;
