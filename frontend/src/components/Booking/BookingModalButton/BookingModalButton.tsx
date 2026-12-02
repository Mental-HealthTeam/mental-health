import { useTranslation } from 'react-i18next'

import { useBookingModal } from '../../../providers/BookingModalProvider'
import type { BookingSpecialist } from '../../../providers/BookingModalProvider'
import type { Slot } from '../../../types/specialist'
import type { SelectionSource } from '../../../utils/analytics'

import { PrimaryButton } from '../../UI/Buttons'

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
