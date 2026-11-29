import type { Rating } from "./specialist"

export type FeaturedReview = {
    psychologist_id: string
    psychologist_full_name: string
    client_name: string
    avatar_url_client: string | null
    avatar_url_psychologist: string | null
    review_text: string
    rating: Rating
}