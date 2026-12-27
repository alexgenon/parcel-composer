import {exportFileName} from "./exportFileName";

test('uses the 1-based month and the day of the month', () => {
    // 27 December 2026 is a Sunday: getDay() would give 0 and getMonth() 11.
    expect(exportFileName(new Date(2026, 11, 27, 9, 5))).toBe("colis_bpost_2026_12_27_09_05.csv");
});
