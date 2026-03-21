import React from "react";
import LabelRow from "./LabelRow";

interface WageRowProps {
    label: string;
    value: string;
}

const WageRow: React.FC<WageRowProps> = ({ label, value }) => (
    <LabelRow label={label}>
        <div>{value}</div>
    </LabelRow>
);

export default WageRow;
