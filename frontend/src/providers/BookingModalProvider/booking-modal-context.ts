import { createContext } from 'react'

import type { Booking } from '../../types/booking'
import type { Slot, SpecialistProfile } from '../../types/specialist'
import type { SelectionSource } from '../../utils/analytics'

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
