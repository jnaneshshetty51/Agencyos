export function getFinancialYear(date: Date = new Date()) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1; // 0-based index

    if (month >= 4) {
        return `${year}-${(year + 1).toString().slice(-2)}`;
    } else {
        return `${year - 1}-${year.toString().slice(-2)}`;
    }
}
