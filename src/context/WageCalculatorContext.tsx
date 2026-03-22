import React, {
    createContext,
    useContext,
    useState,
    useMemo,
    useEffect,
} from "react";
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
    // Load from localStorage or use defaults
    const getLS = <T,>(key: string, fallback: T): T => {
        try {
            const val = localStorage.getItem(key);
            if (val !== null) return JSON.parse(val);
        } catch {
            // If parsing fails
        }
        return fallback;
    };

    const [type, setType] = useState<string>(() =>
        getLS("wc_type", defaultType),
    );
    const [mainAmount, setMainAmount] = useState<number>(() =>
        getLS("wc_mainAmount", defaultMainAmount),
    );
    const [hoursPerDay, setHoursPerDay] = useState<number>(() =>
        getLS("wc_hoursPerDay", DEFAULT_HOURS_PER_DAY),
    );
    const [daysPerWeek, setDaysPerWeek] = useState<number>(() =>
        getLS("wc_daysPerWeek", DEFAULT_DAYS_PER_WEEK),
    );
    const [weeksPerYear, setWeeksPerYear] = useState<number>(() =>
        getLS("wc_weeksPerYear", DEFAULT_WEEKS_PER_YEAR),
    );
    const [reductions, setReductions] = useState<Reduction[]>(() =>
        getLS("wc_reductions", [
            { label: "401k", value: 250, mode: "fixed", type: "pretax" },
            { label: "Federal Tax", value: 20, mode: "percent", type: "tax" },
            { label: "State Tax", value: 5, mode: "percent", type: "tax" },
            { label: "Insurance", value: 50, mode: "fixed", type: "posttax" },
        ]),
    );
    const [paySchedule, setPaySchedule] = useState<"biweekly" | "semimonthly">(
        () => getLS("wc_paySchedule", "biweekly"),
    );

    // Persist to localStorage on change
    useEffect(() => {
        localStorage.setItem("wc_type", JSON.stringify(type));
    }, [type]);
    useEffect(() => {
        localStorage.setItem("wc_mainAmount", JSON.stringify(mainAmount));
    }, [mainAmount]);
    useEffect(() => {
        localStorage.setItem("wc_hoursPerDay", JSON.stringify(hoursPerDay));
    }, [hoursPerDay]);
    useEffect(() => {
        localStorage.setItem("wc_daysPerWeek", JSON.stringify(daysPerWeek));
    }, [daysPerWeek]);
    useEffect(() => {
        localStorage.setItem("wc_weeksPerYear", JSON.stringify(weeksPerYear));
    }, [weeksPerYear]);
    useEffect(() => {
        localStorage.setItem("wc_reductions", JSON.stringify(reductions));
    }, [reductions]);
    useEffect(() => {
        localStorage.setItem("wc_paySchedule", JSON.stringify(paySchedule));
    }, [paySchedule]);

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
