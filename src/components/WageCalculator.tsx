import WageRow from "./WageRow";
import React, { useState } from "react";
import "./WageCalculator.css";
import {
    wageTypes,
    defaultType,
    defaultMainAmount,
    defaultWages,
} from "../data/wageData";
import { calculateWages } from "../utils/wageUtils";

const WageCalculator: React.FC = () => {
    const [type, setType] = useState(defaultType);
    const [mainAmount, setMainAmount] = useState(defaultMainAmount);
    const [wages, setWages] = useState(defaultWages);

    React.useEffect(() => {
        if (type !== "input") {
            setWages(calculateWages(mainAmount, type));
        }
    }, [mainAmount, type]);

    const handleMainAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setMainAmount(Number(e.target.value));
    };

    const handleTypeChange = (value: string) => {
        setType(value);
    };

    // const handleInputChange =
    //     (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    //         const value = Number(e.target.value);
    //         setWages((prev) => ({ ...prev, [field]: value }));
    //         if (type === "input") {
    //             setMainAmount(value);
    //         }
    //     };

    // Money formatter
    const money = (n: number) =>
        n.toLocaleString(undefined, {
            style: "currency",
            currency: "USD",
            maximumFractionDigits: 2,
        });

    return (
        <div className="wage-calculator">
            <h2>Wage Calculator</h2>
            <form className="wage-calculator__form">
                <div className="wage-calculator__row main-amount-row">
                    <label>Main Amount:</label>
                    <input
                        className="main-amount-input"
                        type="number"
                        value={mainAmount}
                        onChange={handleMainAmountChange}
                        disabled={type === "input"}
                    />
                </div>
                <div className="wage-calculator__row">
                    <label>Type:</label>
                    <div className="type-radio-group">
                        {wageTypes.map((t) => (
                            <button
                                key={t.value}
                                type="button"
                                className={`type-radio-btn${type === t.value ? " selected" : ""}`}
                                title={t.label}
                                onClick={() => handleTypeChange(t.value)}
                            >
                                {t.value.charAt(0).toUpperCase()}
                            </button>
                        ))}
                    </div>
                </div>
                <WageRow label="Hourly:" value={money(wages.hourly)} />
                <WageRow label="Daily:" value={money(wages.daily)} />
                <WageRow label="Weekly:" value={money(wages.weekly)} />
                <WageRow label="Monthly:" value={money(wages.monthly)} />
                <WageRow label="Yearly:" value={money(wages.yearly)} />
            </form>
        </div>
    );
};

export default WageCalculator;
