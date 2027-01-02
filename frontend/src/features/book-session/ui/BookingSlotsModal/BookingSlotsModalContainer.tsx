import type { BookingSlotsModalPayload } from '@/shared/model'

import { useBookingModal } from '../../model/useBookingModal'
import { BookingSlotsFlow } from './BookingSlotsFlow'

type Props = BookingSlotsModalPayload & {
    open: boolean
    onClose: () => void
    onExited: () => void
}

export const BookingSlotsModalContainer = ({ specialist, slots, ...props }: Props) => {
    const { updatedSpecialist, onCheckoutReady } = useBookingModal()

    const currentSpecialist =
        updatedSpecialist?.psychologist_id === specialist.psychologist_id
            ? updatedSpecialist
            : undefined

    return (
        <BookingSlotsFlow
            {...props}
            specialist={currentSpecialist ?? specialist}
            slots={currentSpecialist?.mock_slots ?? slots}
            onCheckoutReady={onCheckoutReady}
        />
    )
}
