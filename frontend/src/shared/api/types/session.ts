import type { SymptomCode } from '../../../entities/specialist/modal/psychologist.ts'

export type BookingStatus =
    'pending' | 'confirmed' | 'declined' | 'cancelled' | 'completed' | 'disputed'

export type PaymentStatus = 'unpaid' | 'held' | 'paid' | 'refunded'

export type SessionStatus = 'scheduled' | 'completed' | 'available'

export type SessionPsychologist = {
    psychologist_id: string
    full_name: string
    title: string
    avatar_url: string | null
    is_verified: boolean
}

export type SessionClient = {
    id: string
    name: string | null
    avatar_url: string | null
}

export type SessionBooking = {
    booking_id: string
    selected_time: string
    status: BookingStatus
    payment_status: PaymentStatus
    price: string
    currency: string
    meet_link: string | null
    psychologist: SessionPsychologist
    client: SessionClient | null
    saved: boolean
}

export type SessionsResponse = {
    items: SessionBooking[]
    total: number
}

export type RawFreeSlot = {
    time: string
}

export type AvailableSlot = {
    slot_id: string
    selected_time: string
}

export type SessionPsychologistInfo = Omit<SessionPsychologist, 'is_verified'> & {
    specializations: string[]
}

export type SessionPsychologistBooking = Omit<SessionBooking, 'psychologist' | 'saved'> & {
    psychologist: SessionPsychologistInfo
    request: SymptomCode[]
}

export type PsychologistSessionsResponse = {
    booked_items: SessionPsychologistBooking[]
    free_slots: RawFreeSlot[]
    total: number
}

export type SessionItem = SessionBooking | SessionPsychologistBooking | AvailableSlot
