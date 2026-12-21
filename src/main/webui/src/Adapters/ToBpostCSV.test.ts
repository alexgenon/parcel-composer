import {ToBpostCSV} from "./ToBpostCSV";
import {Address} from "../Address/Address";

const address: Address = {
    businessId: "BenGenlutBastogne", originalString: "", firstName: "Ben", lastName: "Genlut",
    street: "rue des remparts", streetNb: "1", postboxLetter: "", city: "Bastogne", postcode: 6600,
    email: null,
};

// toBPostCSV is private: reached through a cast to test the line format without decoding the ISO-8859-1 Blob
const toLine = (a: Address) => (ToBpostCSV as any).toBPostCSV(a, "SENDER;") as string;

test('an address without email leaves the email column empty', () => {
    const line = toLine(address);
    expect(line).not.toContain("null");
    expect(line.startsWith("Ben;Genlut;;rue des remparts;1;;6600;Bastogne;;;SENDER;")).toBe(true);
});

test('an address with email puts it in the email column', () => {
    expect(toLine({...address, email: "ben@example.com"})).toContain(";Bastogne;ben@example.com;;");
});
