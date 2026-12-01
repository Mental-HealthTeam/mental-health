import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from './baseQueryWithReauth'
import type { FeaturedReview } from '../types/review'

export const FEATURED_REVIEWS_LIMIT = 10

type GetFeaturedReviewsParams = {
    lang: 'uk' | 'en'
    limit?: number
}

export const reviewsApi = createApi({
    reducerPath: 'reviewsApi',
    baseQuery: baseQueryWithReauth,
    endpoints: (builder) => ({
        getFeaturedReviews: builder.query<FeaturedReview[], GetFeaturedReviewsParams>({
            query: ({ lang, limit = FEATURED_REVIEWS_LIMIT }) => ({
                url: '/reviews/featured',
                method: 'GET',
                params: { lang, limit },
            }),
        }),
    }),
})

export const { useGetFeaturedReviewsQuery } = reviewsApi
