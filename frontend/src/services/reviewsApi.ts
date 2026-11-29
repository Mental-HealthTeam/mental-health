import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from './baseQueryWithReauth'
import type { FeaturedReview } from '../types/review'

export const reviewsApi = createApi({
    reducerPath: 'reviewsApi',
    baseQuery: baseQueryWithReauth,
    endpoints: (builder) => ({
        getFeaturedReviews: builder.query<FeaturedReview[], { lang: 'uk' | 'en' }>({
            query: ({ lang }) => ({
                url: '/reviews/featured',
                method: 'GET',
                params: { lang },
            }),
        }),
    }),
})

export const { useGetFeaturedReviewsQuery } = reviewsApi
