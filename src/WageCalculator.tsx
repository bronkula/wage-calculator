import React, { useState } from "react";
import "./WageCalculator.css";

const wageTypes = [
    { label: "Per Hour", value: "hour" },
    { label: "Per Day", value: "day" },
    { label: "Per Week", value: "week" },
    { label: "Per Month", value: "month" },
    { label: "Input", value: "input" },
];

const HOURS_PER_DAY = 8;
const DAYS_PER_WEEK = 5;
const WEEKS_PER_YEAR = 52;
const MONTHS_PER_YEAR = 12;

function calculateWages(amount: number, type: string) {
    let hourly = 0,
        daily = 0,
        weekly = 0,
        monthly = 0,
        yearly = 0;
    switch (type) {
        case "hour":
            hourly = amount;
            daily = hourly * HOURS_PER_DAY;
            weekly = daily * DAYS_PER_WEEK;
            monthly = (weekly * WEEKS_PER_YEAR) / MONTHS_PER_YEAR;
            yearly = weekly * WEEKS_PER_YEAR;
            break;
        case "day":
            daily = amount;
            hourly = daily / HOURS_PER_DAY;
            weekly = daily * DAYS_PER_WEEK;
            monthly = (weekly * WEEKS_PER_YEAR) / MONTHS_PER_YEAR;
            yearly = weekly * WEEKS_PER_YEAR;
            break;
        case "week":
            weekly = amount;
            daily = weekly / DAYS_PER_WEEK;
            hourly = daily / HOURS_PER_DAY;
            monthly = (weekly * WEEKS_PER_YEAR) / MONTHS_PER_YEAR;
            yearly = weekly * WEEKS_PER_YEAR;
            break;
        case "month":
            monthly = amount;
            weekly = (monthly * MONTHS_PER_YEAR) / WEEKS_PER_YEAR;
            daily = weekly / DAYS_PER_WEEK;
            hourly = daily / HOURS_PER_DAY;
            yearly = monthly * MONTHS_PER_YEAR;
            break;
        case "input":
            // handled separately
            break;
        default:
            break;
    }
    return { hourly, daily, weekly, monthly, yearly };
}

const WageCalculator: React.FC = () => {
    const [type, setType] = useState("hour");
    const [mainAmount, setMainAmount] = useState(0);
    const [wages, setWages] = useState({
        hourly: 0,
        daily: 0,
        weekly: 0,
        monthly: 0,
        yearly: 0,
    });

    React.useEffect(() => {
        if (type !== "input") {
            setWages(calculateWages(mainAmount, type));
        }
    }, [mainAmount, type]);

    const handleMainAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setMainAmount(Number(e.target.value));
    };

    const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setType(e.target.value);
    };

    const handleInputChange =
        (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
            const value = Number(e.target.value);
            setWages((prev) => ({ ...prev, [field]: value }));
            if (type === "input") {
                setMainAmount(value);
            }
        };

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
                <div className="wage-calculator__row">
                    <label>Type:</label>
                    <select value={type} onChange={handleTypeChange}>
                        {wageTypes.map((t) => (
                            <option key={t.value} value={t.value}>
                                {t.label}
                            </option>
                        ))}
                    </select>
                </div>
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
                    <label>Hourly:</label>
                    <input
                        type="text"
                        value={
                            type === "input"
                                ? money(wages.hourly)
                                : money(wages.hourly)
                        }
                        readOnly
                        className="money-output"
                        style={{ textAlign: "right" }}
                    />
                </div>
                <div className="wage-calculator__row">
                    <label>Daily:</label>
                    <input
                        type="text"
                        value={
                            type === "input"
                                ? money(wages.daily)
                                : money(wages.daily)
                        }
                        readOnly
                        className="money-output"
                        style={{ textAlign: "right" }}
                    />
                </div>
                <div className="wage-calculator__row">
                    <label>Weekly:</label>
                    <input
                        type="text"
                        value={
                            type === "input"
                                ? money(wages.weekly)
                                : money(wages.weekly)
                        }
                        readOnly
                        className="money-output"
                        style={{ textAlign: "right" }}
                    />
                </div>
                <div className="wage-calculator__row">
                    <label>Monthly:</label>
                    <input
                        type="text"
                        value={
                            type === "input"
                                ? money(wages.monthly)
                                : money(wages.monthly)
                        }
                        readOnly
                        className="money-output"
                        style={{ textAlign: "right" }}
                    />
                </div>
                <div className="wage-calculator__row">
                    <label>Yearly:</label>
                    <input
                        type="text"
                        value={
                            type === "input"
                                ? money(wages.yearly)
                                : money(wages.yearly)
                        }
                        readOnly
                        className="money-output"
                        style={{ textAlign: "right" }}
                    />
                </div>
            </form>
        </div>
    );
};

export default WageCalculator;
