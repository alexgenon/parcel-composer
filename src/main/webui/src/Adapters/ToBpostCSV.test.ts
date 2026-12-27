import {ToBpostCSV} from "./ToBpostCSV";
import type {Address} from "../Address/Address";

const address: Address = {
    businessId: "BenGenlutBastogne", originalString: "", firstName: "Ben", lastName: "Genlut",
    street: "rue des remparts", streetNb: "1", postboxLetter: "", city: "Bastogne", postcode: 6600,
    email: null,
};

// toBPostCSV and toIso are private: reached through a cast to test them without decoding the ISO-8859-1 Blob
const internals = ToBpostCSV as unknown as {
    toBPostCSV(a: Address, senderHeader: string): string
    toIso(input: string): Uint8Array
};
const toLine = (a: Address) => internals.toBPostCSV(a, "SENDER;");

test('an address without email leaves the email column empty', () => {
    const line = toLine(address);
    expect(line).not.toContain("null");
    expect(line.startsWith("Ben;Genlut;;rue des remparts;1;;6600;Bastogne;;;SENDER;")).toBe(true);
});

test('an address with email puts it in the email column', () => {
    expect(toLine({...address, email: "ben@example.com"})).toContain(";Bastogne;ben@example.com;;");
});

const toIso = (s: string) => Array.from(internals.toIso(s));

test('encodes Latin-1 characters as single ISO-8859-1 bytes', () => {
    expect(toIso("Liège;ç")).toEqual([0x4c, 0x69, 0xe8, 0x67, 0x65, 0x3b, 0xe7]);
});

test('replaces characters outside ISO-8859-1 with "?", one per code point', () => {
    expect(toIso("€😀")).toEqual([0x3f, 0x3f]);
});
