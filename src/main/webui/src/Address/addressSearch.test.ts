import {normalizeForSearch, searchAddresses} from "./addressSearch";
import type {Address} from "./Address";

const address = (firstName: string, lastName: string, city: string): Address => ({
    businessId: firstName + lastName + city, originalString: "", firstName, lastName,
    street: "Rue Haute", streetNb: "12", postboxLetter: "", city, postcode: 1000, email: null,
});

const book = [address("Hélène", "Dupont", "Liège"), address("Marc", "Van Damme", "Gent")];

test('normalization drops accents, case and whitespace', () => {
    expect(normalizeForSearch("  Hélène  DUPONT ")).toBe("helenedupont");
});

test('search ignores accents, case and spaces, in both name orders', () => {
    expect(searchAddresses(book, "helene dupont")).toEqual([book[0]]);
    expect(searchAddresses(book, "Dupont Hélène")).toEqual([book[0]]);
    expect(searchAddresses(book, "vandamme")).toEqual([book[1]]);
    expect(searchAddresses(book, "liege")).toEqual([book[0]]);
});

test('regex metacharacters are matched literally instead of throwing', () => {
    expect(() => searchAddresses(book, "(du")).not.toThrow();
    expect(searchAddresses(book, "(du")).toEqual([]);
});

test('only the first line of a pasted address is used, and short queries return nothing', () => {
    expect(searchAddresses(book, "Marc Van Damme\nKorenmarkt 1\n9000 Gent")).toEqual([book[1]]);
    expect(searchAddresses(book, "m")).toEqual([]);
});
