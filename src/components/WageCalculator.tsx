import WageRow from "./WageRow";
import React from "react";
import "./WageCalculator.css";
import TypeRadioGroup from "./TypeRadioGroup";
import ScheduleInputRow from "./ScheduleInputRow";
import { calculateWages, toMoney } from "../utils/wageUtils";
import {
    WageCalculatorProvider,
    useWageCalculator,
} from "../context/WageCalculatorContext";
import ReductionsSection from "./Reductions/ReductionsSection";

const WageCalculatorInner: React.FC = () => {
    const {
        type,
        setType,
        mainAmount,
        setMainAmount,
        hoursPerDay,
        setHoursPerDay,
        daysPerWeek,
        setDaysPerWeek,
        weeksPerYear,
        setWeeksPerYear,
        wages,
        reductions,
        setReductions,
        paySchedule,
        setPaySchedule,
    } = useWageCalculator();

    React.useEffect(() => {
        if (type !== "input") {
            calculateWages(
                mainAmount,
                type,
                hoursPerDay,
                daysPerWeek,
                weeksPerYear,
            );
        }
    }, [mainAmount, type, hoursPerDay, daysPerWeek, weeksPerYear]);

    // Reductions logic is now handled in ReductionsSection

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
                    <div className="row split">
                        <label>Pay Schedule</label>
                        <div>
                            <label>
                                <input
                                    type="radio"
                                    name="paySchedule"
                                    value="biweekly"
                                    checked={paySchedule === "biweekly"}
                                    onChange={() => setPaySchedule("biweekly")}
                                />
                                Every Two Weeks
                            </label>
                            <label style={{ marginLeft: 16 }}>
                                <input
                                    type="radio"
                                    name="paySchedule"
                                    value="semimonthly"
                                    checked={paySchedule === "semimonthly"}
                                    onChange={() =>
                                        setPaySchedule("semimonthly")
                                    }
                                />
                                Twice Monthly
                            </label>
                        </div>
                    </div>
                    <WageRow label="Hourly" value={toMoney(wages.hourly)} />
                    <WageRow label="Daily" value={toMoney(wages.daily)} />
                    <WageRow label="Weekly" value={toMoney(wages.weekly)} />
                    <WageRow label="Monthly" value={toMoney(wages.monthly)} />
                    <WageRow label="Yearly" value={toMoney(wages.yearly)} />
                </form>
            </div>
            {/* Work Schedule Card Section */}
            <div className="card">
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
            {/* Reductions Card Section */}
            <div className="card">
                <h3>Reductions</h3>
                <ReductionsSection
                    wages={wages}
                    reductions={reductions}
                    setReductions={setReductions}
                    paySchedule={paySchedule}
                />
            </div>
        </div>
    );
};

const WageCalculator: React.FC = () => (
    <WageCalculatorProvider>
        <WageCalculatorInner />
    </WageCalculatorProvider>
);

export default WageCalculator;
