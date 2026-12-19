import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react'
import type {BaseQueryFn, FetchArgs, FetchBaseQueryError} from '@reduxjs/toolkit/query/react'

const rawBaseQuery = fetchBaseQuery({
    baseUrl: '/api/',
    // Authentication relies on the HttpOnly session cookie set by the backend (OIDC web-app mode).
    credentials: 'same-origin',
    // Tells Quarkus OIDC this is a JavaScript client: it answers 499 instead of redirecting to Google.
    prepareHeaders: (headers) => {
        headers.set('X-Requested-With', 'JavaScript')
        return headers
    }
})

// A 499 (Quarkus OIDC, no session) or 401 means the session is gone: reload so the backend redirects to the login page.
const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args, api, extra) => {
    const result = await rawBaseQuery(args, api, extra)
    if (result.error && (result.error.status === 499 || result.error.status === 401)) {
        window.location.reload()
    }
    return result
}

// noinspection TypeScriptValidateTypes
export const parcelComposerApi = createApi({
    reducerPath: 'parcelComposer',
    tagTypes: ['Address', 'bpost'],
    baseQuery,
    endpoints: () => ({})
})
