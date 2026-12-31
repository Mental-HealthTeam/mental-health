import type {
    SpecialistMe,
    SpecialistProfile,
    UpdateProfileBody,
} from '@/entities/specialist/model/specialist.ts'

import {
    authApi,
    type AvailableSlot,
    type PsychologistSessionsResponse,
    type SessionItem,
} from '@/shared/api'

export const specialistProfileApi = authApi.injectEndpoints({
    endpoints: (builder) => ({
        getSpecialistMe: builder.query<SpecialistProfile, { lang?: string }>({
            query: ({ lang = 'uk' }) => ({
                url: `/psychologists/me/profile`,
                method: 'GET',
                params: { lang },
            }),
            providesTags: ['SpecialistMe'],
        }),
        updateSpecialistProfile: builder.mutation<SpecialistMe, UpdateProfileBody>({
            query: (body) => ({
                url: '/psychologists/me/profile',
                method: 'PATCH',
                body,
            }),
            invalidatesTags: (_result, error) => (error ? [] : ['SpecialistMe']),
        }),
        getPsychologistSessions: builder.query<SessionItem[], { lang?: string }>({
            query: ({ lang = 'uk' }) => ({
                url: '/psychologist/sessions',
                method: 'GET',
                params: { lang },
            }),
            transformResponse: (response: PsychologistSessionsResponse): SessionItem[] => [
                ...(response.booked_items ?? []),
                ...(response.free_slots ?? []).map((slot): AvailableSlot => ({
                    slot_id: slot.time,
                    selected_time: slot.time,
                })),
            ],
            providesTags: ['Sessions'],
        }),
    }),
})

export const {
    useGetSpecialistMeQuery,
    useUpdateSpecialistProfileMutation,
    useGetPsychologistSessionsQuery,
} = specialistProfileApi
