import React, { createContext, useContext, useState, useMemo } from "react";
import {
    defaultType,
    defaultMainAmount,
    defaultWages,
    DEFAULT_HOURS_PER_DAY,
    DEFAULT_DAYS_PER_WEEK,
    DEFAULT_WEEKS_PER_YEAR,
} from "../data/wageData";
import { calculateWages } from "../utils/wageUtils";

export type Reduction = {
    label: string;
    value: number;
    mode: "percent" | "fixed";
    type: "pretax" | "tax" | "posttax";
};

interface WageCalculatorContextType {
    type: string;
    setType: React.Dispatch<React.SetStateAction<string>>;
    mainAmount: number;
    setMainAmount: React.Dispatch<React.SetStateAction<number>>;
    hoursPerDay: number;
    setHoursPerDay: React.Dispatch<React.SetStateAction<number>>;
    daysPerWeek: number;
    setDaysPerWeek: React.Dispatch<React.SetStateAction<number>>;
    weeksPerYear: number;
    setWeeksPerYear: React.Dispatch<React.SetStateAction<number>>;
    wages: Record<string, number>;
    reductions: Reduction[];
    setReductions: React.Dispatch<React.SetStateAction<Reduction[]>>;
    paySchedule: "biweekly" | "semimonthly";
    setPaySchedule: React.Dispatch<
        React.SetStateAction<"biweekly" | "semimonthly">
    >;
}

const WageCalculatorContext = createContext<
    WageCalculatorContextType | undefined
>(undefined);

export const WageCalculatorProvider: React.FC<{
    children: React.ReactNode;
}> = ({ children }) => {
    const [type, setType] = useState(defaultType);
    const [mainAmount, setMainAmount] = useState(defaultMainAmount);
    const [hoursPerDay, setHoursPerDay] = useState(DEFAULT_HOURS_PER_DAY);
    const [daysPerWeek, setDaysPerWeek] = useState(DEFAULT_DAYS_PER_WEEK);
    const [weeksPerYear, setWeeksPerYear] = useState(DEFAULT_WEEKS_PER_YEAR);
    const [reductions, setReductions] = useState<Reduction[]>([
        { label: "401k", value: 250, mode: "fixed", type: "pretax" },
        { label: "Federal Tax", value: 20, mode: "percent", type: "tax" },
        { label: "State Tax", value: 5, mode: "percent", type: "tax" },
        { label: "Insurance", value: 50, mode: "fixed", type: "posttax" },
    ]);
    // paySchedule: "biweekly" (every two weeks) or "semimonthly" (twice monthly)
    const [paySchedule, setPaySchedule] = useState<"biweekly" | "semimonthly">(
        "biweekly",
    );

    const wages = useMemo(() => {
        if (type !== "input") {
            return calculateWages(
                mainAmount,
                type,
                hoursPerDay,
                daysPerWeek,
                weeksPerYear,
            );
        }
        return defaultWages;
    }, [mainAmount, type, hoursPerDay, daysPerWeek, weeksPerYear]);

    return (
        <WageCalculatorContext.Provider
            value={{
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
            }}
        >
            {children}
        </WageCalculatorContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export function useWageCalculator() {
    const context = useContext(WageCalculatorContext);
    if (!context) {
        throw new Error(
            "useWageCalculator must be used within a WageCalculatorProvider",
        );
    }
    return context;
}
