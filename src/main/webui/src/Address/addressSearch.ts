import type {Address} from "./Address";

/**
 * Folds a string for matching: lower case, accents removed ("é" → "e") and every whitespace dropped,
 * so "dupont marie", "Dupont  Marie" and "dupontmarié" all match each other.
 * NFD splits "é" into "e" + U+0301, and \p{M} removes the combining mark.
 */
export function normalizeForSearch(input: string): string {
    return input.normalize("NFD").replace(/\p{M}/gu, "").replace(/\s+/g, "").toLowerCase();
}

function searchableText(address: Address): string {
    // Both name orders, so "Marie Dupont" and "Dupont Marie" both match.
    return normalizeForSearch(
        [address.firstName, address.lastName, address.lastName, address.firstName,
            address.street, address.postcode, address.city].join(" "));
}

/**
 * Plain substring match (String.includes), never a regular expression: user input such as "(" or "+"
 * is data, not a pattern. Only the first line counts, because a pasted address starts with the name.
 */
export function searchAddresses(book: readonly Address[], query: string, minLength = 2): Address[] {
    const needle = normalizeForSearch(query.split(/\r\n|\r|\n/)[0] ?? "");
    if (needle.length < minLength) {
        return [];
    }
    return book.filter(address => searchableText(address).includes(needle));
}
