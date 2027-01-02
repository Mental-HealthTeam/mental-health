import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { trackEvent } from '@/shared/lib/analytics.ts'

import { Modal } from '@/shared/ui/Modal'

import { BookingSlotsFooter } from './BookingSlotsFooter.tsx'
import { BookingSlotsList } from './BookingSlotsList.tsx'
import { BookingSpecialist } from './BookingSpecialist.tsx'
import type { BookingSlotsModalProps } from '../../model/bookingSlots.types.ts'
import { useBookingSlots } from './useBookingSlots.ts'
import { useBookingSubmit } from './useBookingSubmit.ts'

import './BookingSlotsModal.scss'
import { useBookingModal } from '../../model/useBookingModal.ts'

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
    onExited,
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
            onExited={onExited}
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
