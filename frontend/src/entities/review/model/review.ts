import type { Rating } from '../../specialist/modal/specialist.ts'

export type FeaturedReview = {
    psychologist_id: string
    psychologist_full_name: string
    client_name: string
    avatar_url_client: string | null
    avatar_url_psychologist: string | null
    review_text: string
    rating: Rating
}

export type PsychologistReview = {
    client: { name: string | null; avatar_url: string | null }
    psychologist_id: string
    review_text: string
    rating: number
    created_at: string
}

export type PsychologistReviewsResponse = {
    items: PsychologistReview[]
    total: number
}

export type GetPsychologistReviewsParams = {
    id: string
    lang: 'uk' | 'en'
    limit?: number
    offset?: number
}
