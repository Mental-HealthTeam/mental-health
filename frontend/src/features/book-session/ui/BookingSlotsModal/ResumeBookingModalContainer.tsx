import { useMemo } from 'react'

import type { ResumeBookingModalPayload } from '@/shared/model'

import { useBookingModal } from '../../model/useBookingModal'
import { ResumeBookingFlow } from './ResumeBookingFlow'

type Props = ResumeBookingModalPayload & {
    open: boolean
    onClose: () => void
    onExited: () => void
}

export const ResumeBookingModalContainer = ({ bookingIds, open, onClose, onExited }: Props) => {
    const { pendingBookings, onCheckoutReady, onBookingExpired } = useBookingModal()

    const bookings = useMemo(
        () => pendingBookings.filter((booking) => bookingIds.includes(booking.booking_id)),
        [pendingBookings, bookingIds],
    )

    return (
        <ResumeBookingFlow
            open={open}
            bookings={bookings}
            onClose={onClose}
            onExited={onExited}
            onExpired={() => {
                onClose()
                onBookingExpired()
            }}
            onCheckoutReady={onCheckoutReady}
        />
    )
}
