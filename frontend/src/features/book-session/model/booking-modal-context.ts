import { createContext } from 'react'

import type { Booking } from '@/shared/api/types/booking.ts'
import type { Slot, SpecialistProfile } from '@/entities/specialist/modal/specialist.ts'
import type { SelectionSource } from '@/shared/lib/analytics.ts'

export type BookingSpecialist = Pick<
    SpecialistProfile,
    'psychologist_id' | 'full_name' | 'avatar_url' | 'session_minutes' | 'price_per_hour'
>

export type BookingSelection = {
    specialist: BookingSpecialist
    selectedTime: string
}

export type OpenBookingModalOptions = {
    specialist: BookingSpecialist
    slots: Slot[]
    timeZone?: string
    selectionSource?: SelectionSource
}

type BookingModalContextValue = {
    openBookingModal: (options: OpenBookingModalOptions) => void
    closeBookingModal: () => void
    pendingBookings: Booking[]
    openPendingBookingModal: (bookings: Booking[]) => void
}

export const BookingModalContext = createContext<BookingModalContextValue | null>(null)
