import { createApi } from '@reduxjs/toolkit/query/react'

import type { Booking, CreateBookingRequest } from '@/shared/api/types/booking.ts'
import type { BookingRetryInfo } from '@/shared/api/types/bookingRetryInfo.ts'
import { baseQueryWithReauth } from '@/shared/api/baseQueryWithReauth.ts'

type CreateCheckoutRequest = {
    booking_id: string
}

type CreateCheckoutResponse = {
    session_id: string
    checkout_url: string
}

type BookingsResponse = {
    items: Booking[]
    total: number
    limit: number
    offset: number
}

type CancelBookingRequest = {
    bookingId: string
    lang: 'uk' | 'en'
    confirmNoRefund?: boolean
}

export const bookingsApi = createApi({
    reducerPath: 'bookingsApi',
    baseQuery: baseQueryWithReauth,
    tagTypes: ['PendingBookings'],

    endpoints: (builder) => ({
        createBooking: builder.mutation<Booking, CreateBookingRequest>({
            query: (body) => ({
                url: '/bookings',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['PendingBookings'],
        }),

        cancelBooking: builder.mutation<Booking, CancelBookingRequest>({
            query: ({ bookingId, lang, confirmNoRefund = false }) => ({
                url: `/bookings/${bookingId}/cancel`,
                method: 'POST',
                params: { lang },
                body: {
                    confirm_no_refund: confirmNoRefund,
                },
            }),
            invalidatesTags: (_result, error) => (error ? [] : ['PendingBookings']),
        }),

        createCheckout: builder.mutation<CreateCheckoutResponse, CreateCheckoutRequest>({
            query: (body) => ({
                url: '/payments/checkout',
                method: 'POST',
                body,
            }),
        }),

        getPendingBookings: builder.query<BookingsResponse, { lang: 'uk' | 'en' }>({
            query: ({ lang }) => ({
                url: '/bookings',
                method: 'GET',
                params: {
                    status: 'pending',
                    limit: 100,
                    offset: 0,
                    lang,
                },
            }),
            providesTags: ['PendingBookings'],
        }),

        getBookingRetryInfo: builder.query<
            BookingRetryInfo,
            { bookingId: string; lang: 'uk' | 'en' }
        >({
            query: ({ bookingId, lang }) => ({
                url: `/bookings/${bookingId}/retry-info`,
                method: 'GET',
                params: { lang },
            }),
        }),
    }),
})

export const {
    useCreateBookingMutation,
    useCancelBookingMutation,
    useCreateCheckoutMutation,
    useGetPendingBookingsQuery,
    useGetBookingRetryInfoQuery,
} = bookingsApi
