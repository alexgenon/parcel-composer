import {createSelector, createSlice, nanoid, type PayloadAction} from "@reduxjs/toolkit";
import type {Address} from "../Address/Address";
import type {RootState} from "../app/store";

/**
 * One parcel of the batch. The same address can be in the batch several times (several parcels for
 * one person), so a parcel has its own id: businessId would not identify it.
 */
export interface Parcel {
    parcelId: string
    address: Address
}

interface ParcelBasketState {
    parcels: Parcel[]
}

const initialState: ParcelBasketState = {
    parcels: []
}

export const parcelBasketSlice = createSlice({
    name: 'parcelBasket',
    initialState,
    reducers: {
        addParcel: {
            reducer: (state, action: PayloadAction<Parcel>) => {
                state.parcels.push(action.payload);
            },
            // The id is made in prepare, not in the reducer, which must stay pure (same action in, same state out).
            prepare: (address: Address) => ({payload: {parcelId: nanoid(), address}}),
        },
        removeParcel: (state, action: PayloadAction<string>) => {
            state.parcels = state.parcels.filter(parcel => parcel.parcelId !== action.payload);
        },
        resetBasket: (state) => {
            state.parcels = [];
        }
    }
})

export const {addParcel, removeParcel, resetBasket} = parcelBasketSlice.actions

export const selectParcels = (state: RootState) => state.parcelBasket.parcels

/** Memoised so the Address[] keeps its identity while the batch does not change. */
export const selectBasketAddresses = createSelector([selectParcels], parcels => parcels.map(parcel => parcel.address))

/** How many times each address (by businessId) is already in the batch. */
export const selectCountsByBusinessId = createSelector([selectParcels], parcels => {
    const counts = new Map<string, number>();
    parcels.forEach(({address}) => counts.set(address.businessId, (counts.get(address.businessId) ?? 0) + 1));
    return counts;
})

export default parcelBasketSlice.reducer
