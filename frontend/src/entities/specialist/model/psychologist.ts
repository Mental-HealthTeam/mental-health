import type { SymptomCode } from '@/shared/api'

export type PsychologistTimeSlot = {
    time: string
}

export type Psychologist = {
    psychologist_id: string
    full_name: string
    avatar_url: string | null
    experience_years: number
    price_per_hour: string
    methods: string[]
    topics: SymptomCode[]
    mock_slots: PsychologistTimeSlot[]
    session_minutes: number
}

export type GetPsychologistsParams = {
    limit?: number
    offset?: number
    symptomCodes?: SymptomCode[]
    lang?: 'uk' | 'en'
    minPrice?: number
    maxPrice?: number
    availableDay?: 'today' | 'tomorrow'
}
export type FeaturedPsychologist = {
    psychologist_id: string
    full_name: string
    gender: 'male' | 'female'
    languages: string[]
    short_bio: string
    avatar_url: string | null
}
