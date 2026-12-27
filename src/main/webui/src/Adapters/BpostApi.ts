import {parcelComposerApi} from "../app/parcelComposerApi";

// noinspection TypeScriptValidateTypes
const bpostApi = parcelComposerApi.injectEndpoints({
    endpoints: (builder) => ({
        getSenderHeader: builder.query<string, void>({
            // The endpoint answers text/plain (see openapi.yaml). RTK Query's default "json" handler would run
            // JSON.parse on it, fail with PARSING_ERROR and leave the sender columns of the CSV empty.
            query: () => ({url: 'bpost/sender_header', responseHandler: 'text'})
        })
    })
})

export const {useGetSenderHeaderQuery} = bpostApi
