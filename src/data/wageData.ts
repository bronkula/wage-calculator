// Data and defaults for wage calculator

export const wageTypes = [
    { label: "Per Hour", value: "hour" },
    { label: "Per Day", value: "day" },
    { label: "Per Week", value: "week" },
    { label: "Per Month", value: "month" },
    { label: "Per Year", value: "year" },
];

export const defaultType = "hour";
export const defaultMainAmount = 0;
export const defaultWages = {
    hourly: 0,
    daily: 0,
    weekly: 0,
    monthly: 0,
    yearly: 0,
};
