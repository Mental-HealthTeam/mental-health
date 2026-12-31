import { baseApi } from '@/shared/api'
import type {
    FeaturedReview,
    GetPsychologistReviewsParams,
    PsychologistReviewsResponse,
} from '../model/review.ts'

export const FEATURED_REVIEWS_LIMIT = 10
export const PSYCHOLOGIST_REVIEWS_LIMIT = 10

type GetFeaturedReviewsParams = {
    lang: 'uk' | 'en'
    limit?: number
}

export const reviewsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getFeaturedReviews: builder.query<FeaturedReview[], GetFeaturedReviewsParams>({
            query: ({ lang, limit = FEATURED_REVIEWS_LIMIT }) => ({
                url: '/reviews/featured',
                method: 'GET',
                params: { lang, limit },
            }),
        }),
        getPsychologistReviews: builder.query<
            PsychologistReviewsResponse,
            GetPsychologistReviewsParams
        >({
            query: ({ id, lang, limit = PSYCHOLOGIST_REVIEWS_LIMIT, offset = 0 }) => ({
                url: `/psychologists/${id}/reviews`,
                method: 'GET',
                params: { lang, limit, offset },
            }),
        }),
    }),
})

export const { useGetFeaturedReviewsQuery, useGetPsychologistReviewsQuery } = reviewsApi
