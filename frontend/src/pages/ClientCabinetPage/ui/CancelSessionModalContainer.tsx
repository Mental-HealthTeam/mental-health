import { useRef, useState } from 'react'
import { useDispatch } from 'react-redux'
import { useTranslation } from 'react-i18next'

import { clientCabinetApi } from '@/entities/client'
import { useCancelBookingMutation } from '@/features/book-session'
import type { CancelSessionModalPayload } from '@/shared/model'

import { ApiErrorResolver, type BookingCancellationErrorKey } from '../lib/ApiErrorResolver'

import { CancelSessionModal } from './CancelSessionModal'
import { formatSessionDateTime } from './clientSessionTime'

type Props = CancelSessionModalPayload & {
    open: boolean
    onClose: () => void
    onExited: () => void
}

type CancellationError = {
    messageKey: BookingCancellationErrorKey
    retryBlocked: boolean
}

export const CancelSessionModalContainer = ({
    bookingId,
    selectedTime,
    open,
    onClose,
    onExited,
}: Props) => {
    const dispatch = useDispatch()
    const { t, i18n } = useTranslation('clientCabinet', {
        keyPrefix: 'sessionsTable',
    })

    const language = (i18n.resolvedLanguage ?? i18n.language).startsWith('en') ? 'en' : 'uk'

    const [confirmNoRefund, setConfirmNoRefund] = useState(false)
    const [cancelError, setCancelError] = useState<CancellationError | null>(null)
    const [cancelBooking, { isLoading: isCancelling }] = useCancelBookingMutation()

    const cancelInFlightRef = useRef(false)
    const { date, time } = formatSessionDateTime(selectedTime, language)

    const handleConfirm = async () => {
        if (!open || cancelInFlightRef.current || cancelError?.retryBlocked) {
            return
        }

        cancelInFlightRef.current = true

        try {
            await cancelBooking({
                bookingId,
                lang: language,
                confirmNoRefund,
            }).unwrap()

            onClose()
            dispatch(clientCabinetApi.util.invalidateTags(['ClientSessions']))
        } catch (error: unknown) {
            const resolution = ApiErrorResolver.forBookingCancellation(error)

            if (resolution.action === 'confirmNoRefund') {
                setCancelError(null)
                setConfirmNoRefund(true)
            } else {
                setCancelError({
                    messageKey: resolution.messageKey,
                    retryBlocked: resolution.retryBlocked,
                })
            }
        } finally {
            cancelInFlightRef.current = false
        }
    }

    return (
        <CancelSessionModal
            open={open}
            date={date}
            time={time}
            confirmNoRefund={confirmNoRefund}
            isCancelling={isCancelling}
            error={cancelError ? t(cancelError.messageKey) : null}
            retryBlocked={cancelError?.retryBlocked ?? false}
            onConfirm={() => void handleConfirm()}
            onClose={onClose}
            onExited={onExited}
        />
    )
}
