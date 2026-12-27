import type {Address} from "../Address/Address";

export class ToBpostCSV {
    static exportToBPostCSV(parcels:Address[],senderHeader:string|undefined): Blob {
        const CSVHeader = [
            "Receiver;;;;;;;;;;Sender;;;;;;;;;;;Parcel;;Options;;;;;;;\n" +
            "Receiver First name (20);Receiver Last name (20);Receiver Company (optional-40);Receiver Street (50);Receiver Number (12);Receiver Box (optional-12);Receiver Postal code (20);Receiver City (40);Receiver Email address (optional-50);Receiver Mobile number (optional-12);Sender First name (20);Sender Last name (20);Sender Company (optional-40);Sender VAT number (optional-12);Sender Street (50);Sender Number (12);Sender Box (optional-12);Sender Postal code (20);Sender City (40);Sender Email address (50);Sender Mobile number (optional-12);Weight kg (6);Your reference (optional-50);Payment by receiver on delivery (optional-1);Payment by receiver on delivery amount (optional-7);Payment by receiver on delivery IBAN bank account (optional-16);With warranty (optional-1);Confirmation of delivery (optional-1);Notification language of confirmation of delivery (optional-2);Notification type of confirmation of delivery (optional-50);Contact data of confirmation of delivery (optional-50)\n"
        ]
        const header = senderHeader || ""
        const asCSV = CSVHeader.concat(parcels.map(a => this.toBPostCSV(a,header) + "\n"));
        const csvInIso = asCSV.map(l => this.toIso(l)) // BPost only accepts ISO-8859-1 encoding
        return new Blob(csvInIso,{type:"text/csv;charset=ISO-8859-1"});;
    }

    /**
     * ISO-8859-1 (Latin-1) maps code points U+0000..U+00FF one-to-one to bytes, so no codec library is needed
     * (TextEncoder only does UTF-8). Characters outside Latin-1 (e.g. "€", emoji) become "?", as iconv-lite did.
     */
    private static toIso(input: string): Uint8Array<ArrayBuffer> {
        const codePoints = Array.from(input, c => c.codePointAt(0)!); // iterates code points, not UTF-16 units
        return Uint8Array.from(codePoints, cp => (cp <= 0xff ? cp : 0x3f));
    }

    private static toBPostCSV(address: Address, senderHeader:string): string {
        const asCSV =
            address.firstName + ";" +
            address.lastName +";"+
            ";" +   // Empty for company
            address.street + ";" +
            address.streetNb + ";" +
            address.postboxLetter + ";" +
            address.postcode + ";" +
            address.city +";" +
            (address.email ?? "") + ";" + // optional: null must not become the text "null"
            ";" + // empty for customer phone number
            senderHeader +
            "2;;" + // weight and reference
            ";;;;;;;";
        return asCSV;
    }
}
