// Utility for wage calculations

const HOURS_PER_DAY = 8;
const DAYS_PER_WEEK = 5;
const WEEKS_PER_YEAR = 52;
const MONTHS_PER_YEAR = 12;

export function calculateWages(amount: number, type: string) {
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
        case "year":
            yearly = amount;
            weekly = yearly / WEEKS_PER_YEAR;
            monthly = yearly / MONTHS_PER_YEAR;
            daily = weekly / DAYS_PER_WEEK;
            hourly = daily / HOURS_PER_DAY;
            break;
        default:
            break;
    }
    return { hourly, daily, weekly, monthly, yearly };
}
