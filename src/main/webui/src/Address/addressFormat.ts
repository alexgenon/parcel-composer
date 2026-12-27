import type {Address} from "./Address";

type PostalFields = Pick<Address, "firstName" | "lastName" | "street" | "streetNb" | "postboxLetter" | "postcode" | "city">;

export const fullName = (a: Pick<Address, "firstName" | "lastName">) => `${a.firstName} ${a.lastName}`.trim();

/** Belgian order: street, then number, then box ("Rue Haute 12 bte A"). */
export const streetLine = (a: PostalFields) =>
    [a.street, a.streetNb, a.postboxLetter ? `bte ${a.postboxLetter}` : ""].filter(Boolean).join(" ");

export const cityLine = (a: PostalFields) => [a.postcode || "", a.city].filter(Boolean).join(" ");

export const oneLineAddress = (a: PostalFields) => [streetLine(a), cityLine(a)].filter(Boolean).join(", ");

/** "1 adresse", "3 adresses" */
export const plural = (n: number, singular: string, pluralForm = `${singular}s`) =>
    `${n} ${n === 1 ? singular : pluralForm}`;
