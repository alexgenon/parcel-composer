import {parcelComposerApi} from "../app/parcelComposerApi";

import type {components} from "../app/api-types";

export type UserInfo = components["schemas"]["UserInfo"]

export const userApi = parcelComposerApi.injectEndpoints({
    endpoints: (builder) => ({
        getMe: builder.query<UserInfo, void>({query: () => 'user/me'})
    })
})

export const {useGetMeQuery} = userApi
