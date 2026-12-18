import { fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type {
    BaseQueryApi,
    BaseQueryFn,
    FetchArgs,
    FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react'

import { sessionExpired, sessionRestored } from '../../app/store/slices/authSlice.ts'

const baseQuery = fetchBaseQuery({
    baseUrl: '/api',
    credentials: 'include',
})

let refreshPromise: ReturnType<typeof refreshSession> | null = null

const refreshSession = async (api: BaseQueryApi, extraOptions: object) => {
    try {
        return await baseQuery({ url: '/auth/refresh', method: 'POST' }, api, extraOptions)
    } finally {
        refreshPromise = null
    }
}

export const baseQueryWithReauth: BaseQueryFn<
    string | FetchArgs,
    unknown,
    FetchBaseQueryError
> = async (args, api, extraOptions) => {
    const url = typeof args === 'string' ? args : args.url
    const result = await baseQuery(args, api, extraOptions)

    if (!result.error && url === '/auth/me') {
        api.dispatch(sessionRestored())
    }

    if (result.error?.status !== 401 || url === '/auth/google' || url === '/auth/refresh') {
        return result
    }

    refreshPromise ??= refreshSession(api, extraOptions)
    const refresh = await refreshPromise

    if (refresh.error) {
        if (refresh.error.status === 401 || refresh.error.status === 403) {
            api.dispatch(sessionExpired())
            return result
        }

        return refresh
    }

    const retry = await baseQuery(args, api, extraOptions)

    if (retry.error?.status === 401) {
        api.dispatch(sessionExpired())
    } else if (!retry.error && url === '/auth/me') {
        api.dispatch(sessionRestored())
    }

    return retry
}
