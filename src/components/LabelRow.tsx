import React from "react";

type LabelRowProps = {
    label: string;
    children: React.ReactNode;
};

const LabelRow: React.FC<LabelRowProps> = ({ label, children }) => (
    <div className="row split condensed">
        <label>{label}</label>
        {children}
    </div>
);

export default LabelRow;
