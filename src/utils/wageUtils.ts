// Calculate net per paycheck given yearly net and pay schedule
export function getNetPerPaycheck(
    yearlyNet: number,
    paySchedule: "biweekly" | "semimonthly",
) {
    if (paySchedule === "biweekly") {
        return yearlyNet / 26;
    } else if (paySchedule === "semimonthly") {
        return yearlyNet / 24;
    }
    return 0;
}
// Utility for wage calculations

const MONTHS_PER_YEAR = 12;

export function calculateWages(
    amount: number,
    type: string,
    hoursPerDay: number = 8,
    daysPerWeek: number = 5,
    weeksPerYear: number = 52,
) {
    let hourly = 0,
        daily = 0,
        weekly = 0,
        monthly = 0,
        yearly = 0;
    switch (type) {
        case "hour":
            hourly = amount;
            daily = hourly * hoursPerDay;
            weekly = daily * daysPerWeek;
            monthly = (weekly * weeksPerYear) / MONTHS_PER_YEAR;
            yearly = weekly * weeksPerYear;
            break;
        case "day":
            daily = amount;
            hourly = daily / hoursPerDay;
            weekly = daily * daysPerWeek;
            monthly = (weekly * weeksPerYear) / MONTHS_PER_YEAR;
            yearly = weekly * weeksPerYear;
            break;
        case "week":
            weekly = amount;
            daily = weekly / daysPerWeek;
            hourly = daily / hoursPerDay;
            monthly = (weekly * weeksPerYear) / MONTHS_PER_YEAR;
            yearly = weekly * weeksPerYear;
            break;
        case "month":
            monthly = amount;
            weekly = (monthly * MONTHS_PER_YEAR) / weeksPerYear;
            daily = weekly / daysPerWeek;
            hourly = daily / hoursPerDay;
            yearly = monthly * MONTHS_PER_YEAR;
            break;
        case "year":
            yearly = amount;
            weekly = yearly / weeksPerYear;
            monthly = yearly / MONTHS_PER_YEAR;
            daily = weekly / daysPerWeek;
            hourly = daily / hoursPerDay;
            break;
        default:
            break;
    }
    return { hourly, daily, weekly, monthly, yearly };
}

// Money formatter
export const toMoney = (n: number) =>
    n.toLocaleString(undefined, {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2,
    });
