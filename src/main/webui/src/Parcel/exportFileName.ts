const pad2 = (n: number) => n.toString().padStart(2, "0");

/**
 * colis_bpost_YYYY_MM_DD_HH_mm.csv in local time. getMonth() is 0-based and getDate() (not getDay(),
 * the weekday) is the day of the month.
 */
export function exportFileName(now: Date = new Date()): string {
    const stamp = [now.getFullYear(), pad2(now.getMonth() + 1), pad2(now.getDate()),
        pad2(now.getHours()), pad2(now.getMinutes())].join("_");
    return `colis_bpost_${stamp}.csv`;
}
