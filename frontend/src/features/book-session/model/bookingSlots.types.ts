import type { BookingSlotsModalPayload } from '@/shared/model'

export type BookingSpecialistData = BookingSlotsModalPayload['specialist']

export type BookingSlotsModalProps = BookingSlotsModalPayload & {
    open: boolean
    onClose: () => void
    onExited?: () => void
    onCheckoutReady: (checkoutUrl: string) => void
    onContinue?: (selectedTime: string) => void
}

export type SlotGroup = {
    key: string
    date: Date
    times: string[]
}
