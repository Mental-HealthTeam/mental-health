import { authApi } from '../../../shared/api/authApi.ts'
import type { UserProfile } from '../../../shared/api/types/auth.ts'
import type { SessionsResponse } from '../../../shared/api/types/session.ts'

const sessionUrls = {
    all: '/user/sessions',
    scheduled: '/user/sessions/scheduled',
    completed: '/user/sessions/completed',
    saved: '/user/sessions/saved',
} as const

export type ClientSessionsFilter = keyof typeof sessionUrls

type SetSessionSavedRequest = {
    bookingId: string
    saved: boolean
}

type SetSessionSavedResponse = {
    booking_id: string
    saved: boolean
}

export const clientCabinetApi = authApi
    .enhanceEndpoints({ addTagTypes: ['ClientSessions'] })
    .injectEndpoints({
        endpoints: (builder) => ({
            clientProfile: builder.query<UserProfile, void>({
                query: () => '/users/me',
                providesTags: ['Me'],
            }),
            clientSessions: builder.query<
                SessionsResponse,
                { filter: ClientSessionsFilter; lang: 'uk' | 'en' }
            >({
                query: ({ filter, lang }) => ({
                    url: sessionUrls[filter],
                    params: { lang },
                }),
                providesTags: ['ClientSessions'],
            }),
            setSessionSaved: builder.mutation<SetSessionSavedResponse, SetSessionSavedRequest>({
                query: ({ bookingId, saved }) => ({
                    url: `/user/sessions/${bookingId}/save`,
                    method: saved ? 'POST' : 'DELETE',
                }),
                invalidatesTags: (result) => (result ? ['ClientSessions'] : []),
            }),
        }),
    })

export const { useClientProfileQuery, useClientSessionsQuery, useSetSessionSavedMutation } =
    clientCabinetApi
