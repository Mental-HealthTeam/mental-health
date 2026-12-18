import { useTranslation } from 'react-i18next'

import type { Slot } from '@/entities/specialist/modal/specialist.ts'
import type { SelectionSource } from '@/shared/lib/analytics.ts'

import { PrimaryButton } from '@/shared/ui/Buttons'
import type { BookingSpecialist } from '../model/booking-modal-context'
import { useBookingModal } from '../model/useBookingModal'

type Props = {
    specialist: BookingSpecialist
    slots: Slot[]
    selectionSource?: SelectionSource
}

export const BookingModalButton = ({ specialist, slots, selectionSource }: Props) => {
    const { t } = useTranslation('psychologists')
    const { openBookingModal } = useBookingModal()

    return (
        <PrimaryButton
            onClick={() =>
                openBookingModal({
                    specialist,
                    slots: slots ?? [],
                    selectionSource,
                })
            }
        >
            {t('card.bookSession')}
        </PrimaryButton>
    )
}
