import {parcelComposerApi} from "../app/parcelComposerApi";
import {components} from "../app/api-types";

export type LoadingResult = components["schemas"]["LoadingResult"]

// noinspection TypeScriptValidateTypes
const addressLoaderApi = parcelComposerApi.injectEndpoints({
    endpoints: (builder) => ({
        loadAddresses: builder.mutation<LoadingResult, FormData>({
            query(body){
                return {
                    url : 'address-loader',
                    method: 'POST',
                    body
                }
            },
            invalidatesTags: [{ type: 'Address', id: 'LIST' }],
        })
    }),
})

export const { useLoadAddressesMutation } = addressLoaderApi
