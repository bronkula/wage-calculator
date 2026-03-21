import WageRow from "./WageRow";
import React, { useState } from "react";
import "./WageCalculator.css";
import TypeRadioGroup from "./TypeRadioGroup";
import ScheduleInputRow from "./ScheduleInputRow";
import {
    defaultType,
    defaultMainAmount,
    defaultWages,
    DEFAULT_HOURS_PER_DAY,
    DEFAULT_DAYS_PER_WEEK,
    DEFAULT_WEEKS_PER_YEAR,
} from "../data/wageData";
import { calculateWages, toMoney } from "../utils/wageUtils";

const WageCalculator: React.FC = () => {
    const [type, setType] = useState(defaultType);
    const [mainAmount, setMainAmount] = useState(defaultMainAmount);
    const [hoursPerDay, setHoursPerDay] = useState(DEFAULT_HOURS_PER_DAY);
    const [daysPerWeek, setDaysPerWeek] = useState(DEFAULT_DAYS_PER_WEEK);
    const [weeksPerYear, setWeeksPerYear] = useState(DEFAULT_WEEKS_PER_YEAR);
    const [wages, setWages] = useState(defaultWages);

    React.useEffect(() => {
        if (type !== "input") {
            setWages(
                calculateWages(
                    mainAmount,
                    type,
                    hoursPerDay,
                    daysPerWeek,
                    weeksPerYear,
                ),
            );
        }
    }, [mainAmount, type, hoursPerDay, daysPerWeek, weeksPerYear]);

    const handleMainAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setMainAmount(Number(e.target.value));
    };

    const handleTypeChange = (value: string) => {
        setType(value);
    };

    return (
        <div className="wage-calculator">
            <div className="card">
                <h2>Wage Calculator</h2>
                <form>
                    <div className="row main-amount">
                        <input
                            type="number"
                            value={mainAmount}
                            onChange={handleMainAmountChange}
                            disabled={type === "input"}
                        />
                    </div>
                    <div className="row split">
                        <label>Type</label>
                        <TypeRadioGroup
                            type={type}
                            onTypeChange={handleTypeChange}
                        />
                    </div>

                    <WageRow label="Hourly" value={toMoney(wages.hourly)} />
                    <WageRow label="Daily" value={toMoney(wages.daily)} />
                    <WageRow label="Weekly" value={toMoney(wages.weekly)} />
                    <WageRow label="Monthly" value={toMoney(wages.monthly)} />
                    <WageRow label="Yearly" value={toMoney(wages.yearly)} />
                </form>
            </div>
            {/* Work Schedule Card Section */}
            <div className="card schedule-card">
                <h3>Work Schedule</h3>
                <ScheduleInputRow
                    id="hoursPerDay"
                    label="Hours per day"
                    min={1}
                    max={24}
                    value={hoursPerDay}
                    onChange={setHoursPerDay}
                />
                <ScheduleInputRow
                    id="daysPerWeek"
                    label="Days per week"
                    min={1}
                    max={7}
                    value={daysPerWeek}
                    onChange={setDaysPerWeek}
                />
                <ScheduleInputRow
                    id="weeksPerYear"
                    label="Weeks per year"
                    min={1}
                    max={54}
                    value={weeksPerYear}
                    onChange={setWeeksPerYear}
                />
            </div>
        </div>
    );
};

export default WageCalculator;
