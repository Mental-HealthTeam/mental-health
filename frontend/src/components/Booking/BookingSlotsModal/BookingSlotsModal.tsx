import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { useBookingModal } from '../../../providers/BookingModalProvider'
import { trackEvent } from '../../../utils/analytics'

import { Modal } from '../../UI/Modal'

import { BookingSlotsFooter } from './BookingSlotsFooter/BookingSlotsFooter'
import { BookingSlotsList } from './BookingSlotsList/BookingSlotsList'
import { BookingSpecialist } from './BookingSpecialist/BookingSpecialist'
import type { BookingSlotsModalProps } from './bookingSlots.types'
import { useBookingSlots } from './useBookingSlots'
import { useBookingSubmit } from './useBookingSubmit'

import './BookingSlotsModal.scss'

export const BookingSlotsModal = ({
    open,
    specialist,
    slots,
    initialSelectedTime = '',
    onClose,
    onCheckoutReady,
    timeZone,
    aiSessionId,
    selectionSource,
}: BookingSlotsModalProps) => {
    const { t, i18n } = useTranslation('specialistProfile')
    const { pendingBookings } = useBookingModal()

    const language = i18n.resolvedLanguage ?? i18n.language ?? 'uk'
    const displayedTimeZone = timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone
    const psychologistId = specialist.psychologist_id
    const analyticsSource = selectionSource ?? (aiSessionId ? 'ai' : 'manual')

    const filteredSlots = useMemo(() => {
        const bookedTimes = new Set(
            pendingBookings
                .filter((booking) => booking.psychologist.psychologist_id === psychologistId)
                .map((booking) => Date.parse(booking.selected_time)),
        )

        return slots.filter((slot) => !bookedTimes.has(Date.parse(slot.time)))
    }, [slots, pendingBookings, psychologistId])

    const { availableSlots, groups, dateFormatter, timeFormatter, selectedDateFormatter } =
        useBookingSlots({
            open,
            slots: filteredSlots,
            language,
            timeZone: displayedTimeZone,
        })

    const { selectedSlot, isSubmitting, hasRequestError, handleSelectSlot, handleClose, submit } =
        useBookingSubmit({
            psychologistId,
            initialSelectedTime,
            aiSessionId,
            onClose,
            onCheckoutReady,
        })

    const selected = availableSlots.find(({ date }) => date.getTime() === Date.parse(selectedSlot))

    const handleSlotSelection = (time: string) => {
        if (isSubmitting) {
            return
        }

        const slot = availableSlots.find((availableSlot) => availableSlot.time === time)

        if (!slot) {
            return
        }

        handleSelectSlot(time)

        trackEvent({
            event: 'mock_slot_selected',
            psychologist_id: psychologistId,
            slot_datetime_iso: slot.date.toISOString(),
            selection_source: analyticsSource,
        })
    }

    const handleContinue = () => {
        if (!selected || isSubmitting) {
            return
        }

        const price = Number(specialist.price_per_hour)

        if (Number.isFinite(price)) {
            trackEvent({
                event: 'checkout_initiated',
                psychologist_id: psychologistId,
                slot_datetime_iso: selected.date.toISOString(),
                price,
                selection_source: analyticsSource,
            })
        }

        void submit(selected.time)
    }

    return (
        <Modal
            open={open}
            className="booking-slots-modal"
            title={t('bookingModal.title')}
            closeLabel={t('bookingModal.close')}
            closeDisabled={isSubmitting}
            onClose={handleClose}
        >
            <div className="booking-slots-modal__layout" aria-busy={isSubmitting}>
                <header className="booking-slots-modal__header">
                    <p className="booking-slots-modal__description">
                        {t('bookingModal.description')}
                    </p>

                    <BookingSpecialist specialist={specialist} language={language} />
                </header>

                <BookingSlotsList
                    groups={groups}
                    selectedSlot={selectedSlot}
                    disabled={isSubmitting}
                    dateFormatter={dateFormatter}
                    timeFormatter={timeFormatter}
                    onSelect={handleSlotSelection}
                />

                <BookingSlotsFooter
                    timeZone={displayedTimeZone}
                    selectedDate={selected?.date ?? null}
                    selectedDateFormatter={selectedDateFormatter}
                    hasRequestError={hasRequestError}
                    disabled={!selected || isSubmitting}
                    onContinue={handleContinue}
                />
            </div>
        </Modal>
    )
}
