import { fetchBaseQuery } from '@reduxjs/toolkit/query/react'

import { authApi } from '@/shared/api/authApi.ts'

type ContactRequest = {
    name: string
    contact: string
    message: string
}

const contactBaseQuery = fetchBaseQuery({ baseUrl: '/' })

const contactApi = authApi.injectEndpoints({
    endpoints: (builder) => ({
        sendContactRequest: builder.mutation<void, ContactRequest>({
            async queryFn(body, api, extraOptions) {
                const result = await contactBaseQuery(
                    { url: '/contact', method: 'POST', body },
                    api,
                    extraOptions,
                )

                if (result.error) {
                    return { error: result.error }
                }

                return { data: undefined }
            },
        }),
    }),
})

export const { useSendContactRequestMutation } = contactApi
