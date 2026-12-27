import {configureStore} from "@reduxjs/toolkit";
import reducer, {addParcel, removeParcel, selectBasketAddresses, selectCountsByBusinessId, selectParcels} from "./ParcelBasketSlice";
import type {RootState} from "../app/store";
import type {Address} from "../Address/Address";
import {ToBpostCSV} from "../Adapters/ToBpostCSV";

const marie: Address = {
    businessId: "MarieDupontLiège", originalString: "", firstName: "Marie", lastName: "Dupont",
    street: "Rue Haute", streetNb: "12", postboxLetter: "", city: "Liège", postcode: 4000, email: null,
};

const newStore = () => configureStore({reducer: {parcelBasket: reducer}});
const state = (store: ReturnType<typeof newStore>) => store.getState() as unknown as RootState;

test('the same address added twice gives two parcels and two CSV lines', async () => {
    const store = newStore();
    store.dispatch(addParcel(marie));
    store.dispatch(addParcel(marie));

    const parcels = selectParcels(state(store));
    expect(parcels).toHaveLength(2);
    expect(parcels[0].parcelId).not.toEqual(parcels[1].parcelId);
    expect(selectCountsByBusinessId(state(store)).get(marie.businessId)).toBe(2);

    const csv = await ToBpostCSV.exportToBPostCSV(selectBasketAddresses(state(store)), "S;").text();
    const lines = csv.split("\n").filter(line => line.length > 0);
    expect(lines).toHaveLength(2 + 2); // two header lines, two parcels
});

test('removing one parcel leaves the other copy in the batch', () => {
    const store = newStore();
    store.dispatch(addParcel(marie));
    store.dispatch(addParcel(marie));
    const [first, second] = selectParcels(state(store));

    store.dispatch(removeParcel(first.parcelId));

    expect(selectParcels(state(store))).toEqual([second]);
});

test('the address selector is memoised', () => {
    const store = newStore();
    store.dispatch(addParcel(marie));
    expect(selectBasketAddresses(state(store))).toBe(selectBasketAddresses(state(store)));
});
