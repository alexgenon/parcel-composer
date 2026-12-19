import {parcelComposerApi} from "../app/parcelComposerApi";

export interface UserInfo {
    name?: string
    givenName?: string
    email?: string
}

export const userApi = parcelComposerApi.injectEndpoints({
    endpoints: (builder) => ({
        getMe: builder.query<UserInfo, void>({query: () => 'user/me'})
    })
})

export const {useGetMeQuery} = userApi
