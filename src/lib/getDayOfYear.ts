// AI generated function that maps the current day to a 
// numerical value that corresponds to our database nums
export const getDayOfYear = (date: Date = new Date()) => {
    const startOfYear = Date.UTC(date.getUTCFullYear(), 0, 1);
    const today = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
    return Math.floor((today - startOfYear) / 86400000) + 1;
};