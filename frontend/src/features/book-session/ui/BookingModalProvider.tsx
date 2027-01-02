import { skipToken } from '@reduxjs/toolkit/query'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { openModal, closeModal, selectActiveModal } from '@/shared/model'

import { PageLoadingOverlay } from '@/shared/ui/PageLoadingOverlay'
import { useGetPendingBookingsQuery } from '../api/bookingsApi.ts'
import { useGetPsychologistByIdQuery } from '@/entities/specialist'
import type { Booking } from '@/shared/api'
import { BookingModalContext } from '../model/booking-modal-context.ts'
import type { OpenBookingModalOptions } from '../model/booking-modal-context.ts'

import { canContinuePayment } from '../model/bookingResume.utils.ts'
import { usePendingBookingResume } from '../model/usePendingBookingResume.ts'
import { useDraftBookingResume } from '../model/useDraftBookingResume.ts'
import type { BookingModalRequest } from '../model/useDraftBookingResume.ts'

const BOOKING_CHECK_INTERVAL = 5000
const BOOKING_POLLING_INTERVAL = 20000
const SLOTS_POLLING_INTERVAL = 20000

type Props = {
    children: ReactNode
}

export const BookingModalProvider = ({ children }: Props) => {
    const location = useLocation()
    const { t, i18n } = useTranslation('paymentCancel')

    const redirectingRef = useRef(false)

    const [paymentRedirectUrl, setPaymentRedirectUrl] = useState<string | null>(null)
    const [now, setNow] = useState(() => Date.now())

    const dispatch = useDispatch()
    const activeModal = useSelector(selectActiveModal)

    const activeRequest =
        activeModal?.type === 'bookingSlots' && activeModal.props.locationKey === location.key
            ? activeModal.props
            : null

    const closeBookingModal = useCallback(() => {
        if (activeModal?.type === 'bookingSlots' || activeModal?.type === 'resumeBooking') {
            dispatch(closeModal(activeModal.id))
        }
    }, [activeModal, dispatch])

    useEffect(() => {
        if (
            activeModal?.type === 'bookingSlots' &&
            activeModal.props.locationKey !== location.key
        ) {
            dispatch(closeModal(activeModal.id))
        }
    }, [activeModal, location.key, dispatch])

    const { user, isCheckingUser, isReturnPage, language } = usePendingBookingResume({
        onUserChange: closeBookingModal,
    })

    const { currentData: pendingBookingsResponse, refetch: refetchPendingBookings } =
        useGetPendingBookingsQuery(user && !isCheckingUser ? { lang: language } : skipToken, {
            refetchOnMountOrArgChange: true,
            refetchOnFocus: true,
            refetchOnReconnect: true,
        })

    const pendingBookings = useMemo(() => {
        const items = pendingBookingsResponse?.items ?? []

        return items.filter((booking) => {
            const expiresAt = booking.hold_expires_at ? Date.parse(booking.hold_expires_at) : NaN

            return (
                booking.status === 'pending' &&
                booking.payment_status === 'unpaid' &&
                Number.isFinite(expiresAt) &&
                expiresAt > now
            )
        })
    }, [pendingBookingsResponse, now])

    const hasPendingBookings = pendingBookings.length > 0

    const profileMatch = location.pathname.match(/^\/psychologist-profile\/([^/]+)\/?$/)

    const profilePsychologistId = profileMatch?.[1] ?? null

    const activePsychologistId = activeRequest?.specialist.psychologist_id ?? profilePsychologistId

    const { currentData: updatedSpecialist } = useGetPsychologistByIdQuery(
        activePsychologistId
            ? {
                  id: activePsychologistId,
                  lang: i18n.language,
              }
            : skipToken,
        {
            refetchOnMountOrArgChange: true,
            refetchOnFocus: true,
            refetchOnReconnect: true,
            pollingInterval: activePsychologistId ? SLOTS_POLLING_INTERVAL : 0,
            skipPollingIfUnfocused: true,
        },
    )

    useEffect(() => {
        if (!hasPendingBookings) {
            return
        }

        const interval = window.setInterval(() => {
            setNow(Date.now())
        }, BOOKING_CHECK_INTERVAL)

        return () => {
            window.clearInterval(interval)
        }
    }, [hasPendingBookings])

    useEffect(() => {
        if (!hasPendingBookings || !user || isCheckingUser) {
            return
        }

        const interval = window.setInterval(() => {
            if (document.visibilityState === 'visible') {
                void refetchPendingBookings()
            }
        }, BOOKING_POLLING_INTERVAL)

        return () => {
            window.clearInterval(interval)
        }
    }, [hasPendingBookings, user, isCheckingUser, refetchPendingBookings])

    const openPendingBookingModal = useCallback(
        (bookings: Booking[]) => {
            if (redirectingRef.current) {
                return
            }

            const activeBookings = bookings.filter(canContinuePayment)

            if (activeBookings.length === 0) {
                return
            }

            dispatch(
                openModal({
                    type: 'resumeBooking',
                    props: {
                        bookingIds: activeBookings.map((booking) => booking.booking_id),
                        locationKey: location.key,
                    },
                }),
            )
        },
        [dispatch, location.key],
    )

    const handleExpiredBooking = useCallback(() => {
        void refetchPendingBookings()
    }, [refetchPendingBookings])

    const handleCheckoutReady = useCallback(
        (checkoutUrl: string) => {
            if (redirectingRef.current) {
                return
            }

            redirectingRef.current = true

            closeBookingModal()
            setPaymentRedirectUrl(checkoutUrl)
        },
        [closeBookingModal],
    )

    useEffect(() => {
        if (!paymentRedirectUrl) {
            return
        }

        window.location.assign(paymentRedirectUrl)
    }, [paymentRedirectUrl])

    useEffect(() => {
        const handlePageHide = () => {
            redirectingRef.current = false
            setPaymentRedirectUrl(null)
        }

        const handlePageShow = (event: PageTransitionEvent) => {
            if (event.persisted) {
                redirectingRef.current = false
                setPaymentRedirectUrl(null)
            }
        }

        window.addEventListener('pagehide', handlePageHide)
        window.addEventListener('pageshow', handlePageShow)

        return () => {
            window.removeEventListener('pagehide', handlePageHide)
            window.removeEventListener('pageshow', handlePageShow)
        }
    }, [])

    const showBookingModal = useCallback(
        (options: BookingModalRequest) => {
            if (redirectingRef.current) {
                return
            }

            dispatch(
                openModal({
                    type: 'bookingSlots',
                    props: {
                        ...options,
                        locationKey: location.key,
                    },
                }),
            )
        },
        [dispatch, location.key],
    )

    const openBookingModal = useCallback(
        (options: OpenBookingModalOptions) => {
            showBookingModal(options)
        },
        [showBookingModal],
    )

    useDraftBookingResume({
        enabled: isReturnPage && Boolean(user) && !isCheckingUser && !paymentRedirectUrl,
        language,
        onResume: showBookingModal,
    })

    useEffect(() => {
        if (
            (activeModal?.type === 'bookingSlots' || activeModal?.type === 'resumeBooking') &&
            activeModal.props.locationKey !== location.key
        ) {
            dispatch(closeModal(activeModal.id))
        }
    }, [activeModal, location.key, dispatch])

    const contextValue = useMemo(
        () => ({
            openBookingModal,
            closeBookingModal,
            pendingBookings,
            openPendingBookingModal,
            updatedSpecialist,
            onCheckoutReady: handleCheckoutReady,
            onBookingExpired: handleExpiredBooking,
        }),
        [
            openBookingModal,
            closeBookingModal,
            pendingBookings,
            openPendingBookingModal,
            updatedSpecialist,
            handleCheckoutReady,
            handleExpiredBooking,
        ],
    )

    return (
        <BookingModalContext.Provider value={contextValue}>
            {children}
            <PageLoadingOverlay
                open={Boolean(paymentRedirectUrl)}
                message={t('states.redirecting')}
            />
        </BookingModalContext.Provider>
    )
}
