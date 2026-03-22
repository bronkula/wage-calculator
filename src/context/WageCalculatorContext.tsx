import React, { createContext, useContext, useReducer, useMemo } from "react";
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

// --- Settings State and Reducer ---
type Settings = {
    type: string;
    mainAmount: number;
    hoursPerDay: number;
    daysPerWeek: number;
    weeksPerYear: number;
    reductions: Reduction[];
    paySchedule: "biweekly" | "semimonthly";
};
// const settingsKeys = [
//     "type",
//     "mainAmount",
//     "hoursPerDay",
//     "daysPerWeek",
//     "weeksPerYear",
//     "reductions",
//     "paySchedule",
// ];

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

export const WageCalculatorProvider: React.FC<
    React.PropsWithChildren<object>
> = ({ children }) => {
    // --- useLocalStorage Hook ---
    function useLocalStorage<T>(
        key: string,
        fallback: T,
    ): [T, (value: T | ((prev: T) => T)) => void] {
        const getLS = (): T => {
            try {
                const val = localStorage.getItem(key);
                if (val !== null) return JSON.parse(val);
            } catch {
                // ignore JSON parse/localStorage errors
            }
            return fallback;
        };
        const [value, setValue] = React.useState<T>(getLS);
        React.useEffect(() => {
            localStorage.setItem(key, JSON.stringify(value));
        }, [key, value]);
        return [value, setValue];
    }

    const defaultSettings: Settings = {
        type: defaultType,
        mainAmount: defaultMainAmount,
        hoursPerDay: DEFAULT_HOURS_PER_DAY,
        daysPerWeek: DEFAULT_DAYS_PER_WEEK,
        weeksPerYear: DEFAULT_WEEKS_PER_YEAR,
        reductions: [
            { label: "401k", value: 250, mode: "fixed", type: "pretax" },
            { label: "Federal Tax", value: 20, mode: "percent", type: "tax" },
            { label: "State Tax", value: 5, mode: "percent", type: "tax" },
            { label: "Insurance", value: 50, mode: "fixed", type: "posttax" },
        ],
        paySchedule: "biweekly",
    };

    type Action =
        | { type: "SET_FIELD"; field: keyof Settings; value: any }
        | { type: "SET_ALL"; value: Settings };

    function reducer(state: Settings, action: Action): Settings {
        switch (action.type) {
            case "SET_FIELD":
                return { ...state, [action.field]: action.value };
            case "SET_ALL":
                return { ...action.value };
            default:
                return state;
        }
    }

    const [storedSettings, setStoredSettings] = useLocalStorage<Settings>(
        "wc_settings",
        defaultSettings,
    );
    const [settings, dispatch] = useReducer(reducer, storedSettings);

    // Sync reducer state to localStorage
    React.useEffect(() => {
        setStoredSettings(settings);
    }, [settings, setStoredSettings]);

    const wages = useMemo(() => {
        if (settings.type !== "input") {
            return calculateWages(
                settings.mainAmount,
                settings.type,
                settings.hoursPerDay,
                settings.daysPerWeek,
                settings.weeksPerYear,
            );
        }
        return defaultWages;
    }, [
        settings.mainAmount,
        settings.type,
        settings.hoursPerDay,
        settings.daysPerWeek,
        settings.weeksPerYear,
    ]);

    // const outputValues = settingsKeys.reduce((acc, key) => {
    //     acc[key] = settings[key as keyof Settings];
    //     acc["set" + key.charAt(0).toUpperCase() + key.slice(1)] = (v: any) =>
    //         dispatch({
    //             type: "SET_FIELD",
    //             field: key,
    //             value:
    //                 typeof v === "function"
    //                     ? v(settings[key as keyof Settings])
    //                     : v,
    //         });
    //     return acc;
    // }, {});

    // Provide context with reducer dispatchers for each field
    return (
        <WageCalculatorContext.Provider
            value={{
                type: settings.type,
                setType: (v) =>
                    dispatch({
                        type: "SET_FIELD",
                        field: "type",
                        value: typeof v === "function" ? v(settings.type) : v,
                    }),
                mainAmount: settings.mainAmount,
                setMainAmount: (v) =>
                    dispatch({
                        type: "SET_FIELD",
                        field: "mainAmount",
                        value:
                            typeof v === "function"
                                ? v(settings.mainAmount)
                                : v,
                    }),
                hoursPerDay: settings.hoursPerDay,
                setHoursPerDay: (v) =>
                    dispatch({
                        type: "SET_FIELD",
                        field: "hoursPerDay",
                        value:
                            typeof v === "function"
                                ? v(settings.hoursPerDay)
                                : v,
                    }),
                daysPerWeek: settings.daysPerWeek,
                setDaysPerWeek: (v) =>
                    dispatch({
                        type: "SET_FIELD",
                        field: "daysPerWeek",
                        value:
                            typeof v === "function"
                                ? v(settings.daysPerWeek)
                                : v,
                    }),
                weeksPerYear: settings.weeksPerYear,
                setWeeksPerYear: (v) =>
                    dispatch({
                        type: "SET_FIELD",
                        field: "weeksPerYear",
                        value:
                            typeof v === "function"
                                ? v(settings.weeksPerYear)
                                : v,
                    }),
                wages,
                reductions: settings.reductions,
                setReductions: (v) =>
                    dispatch({
                        type: "SET_FIELD",
                        field: "reductions",
                        value:
                            typeof v === "function"
                                ? v(settings.reductions)
                                : v,
                    }),
                paySchedule: settings.paySchedule,
                setPaySchedule: (v) =>
                    dispatch({
                        type: "SET_FIELD",
                        field: "paySchedule",
                        value:
                            typeof v === "function"
                                ? v(settings.paySchedule)
                                : v,
                    }),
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
