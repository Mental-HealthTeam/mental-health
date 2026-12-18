import type {
    AvailableSlot,
    SessionBooking,
    SessionItem,
    SessionPsychologistBooking,
    SessionStatus,
} from '@/shared/api/types/session.ts'

const SESSION_DURATION_MS = 60 * 60 * 1000

export const isBooking = (item: SessionItem): item is SessionBooking | SessionPsychologistBooking =>
    'booking_id' in item

export const isSlot = (item: SessionItem): item is AvailableSlot => 'slot_id' in item

export const getSessionStatus = (item: SessionItem): SessionStatus => {
    if (isSlot(item)) return 'available'
    if (item.status === 'completed') return 'completed'

    const endsAt = new Date(item.selected_time).getTime() + SESSION_DURATION_MS

    return endsAt < Date.now() ? 'completed' : 'scheduled'
}

export const isVisibleSession = (item: SessionItem): boolean => {
    if (isSlot(item)) {
        return new Date(item.selected_time).getTime() > Date.now()
    }

    return item.status === 'confirmed' || item.status === 'completed'
}

export const getSessionKey = (item: SessionItem): string =>
    isBooking(item) ? item.booking_id : item.slot_id
