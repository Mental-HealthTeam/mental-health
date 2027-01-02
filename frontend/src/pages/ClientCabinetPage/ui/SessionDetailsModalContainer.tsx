import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { useTranslation } from 'react-i18next'

import { useClientSessionsQuery } from '@/entities/client'
import { openModal, type SessionDetailsModalPayload } from '@/shared/model'
import { trackEvent } from '@/shared/lib/analytics'

import { SessionDetailsModal } from './SessionDetailsModal'
import { formatSessionDateTime, getJoinUrl } from './clientSessionTime'

type Props = SessionDetailsModalPayload & {
    open: boolean
    onClose: () => void
    onExited: () => void
}

export const SessionDetailsModalContainer = ({
    bookingId,
    selectedTime,
    filter,
    name,
    avatarUrl,
    isVerified,
    open,
    onClose,
    onExited,
}: Props) => {
    const dispatch = useDispatch()
    const { i18n } = useTranslation()

    const language = (i18n.resolvedLanguage ?? i18n.language).startsWith('en') ? 'en' : 'uk'

    const [now, setNow] = useState(() => Date.now())

    const { currentData } = useClientSessionsQuery({
        filter,
        lang: language,
    })

    const liveSession = currentData?.items.find((session) => session.booking_id === bookingId)

    const sessionTime = liveSession?.selected_time ?? selectedTime
    const { date, time } = formatSessionDateTime(sessionTime, language)
    const joinUrl = liveSession ? getJoinUrl(liveSession, now) : null

    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 1000)

        return () => window.clearInterval(timer)
    }, [])

    const handleJoin = () => {
        if (!open || !joinUrl) return

        window.open(joinUrl, '_blank', 'noopener,noreferrer')
        trackEvent({ event: 'client_session_link_clicked' })
    }

    const handleCancel = () => {
        if (!open) return

        dispatch(
            openModal({
                type: 'cancelSession',
                props: {
                    bookingId,
                    selectedTime: sessionTime,
                },
            }),
        )
    }

    return (
        <SessionDetailsModal
            open={open}
            name={liveSession?.psychologist.full_name ?? name}
            avatarUrl={liveSession ? liveSession.psychologist.avatar_url : avatarUrl}
            isVerified={liveSession?.psychologist.is_verified ?? isVerified}
            date={date}
            time={time}
            canJoin={Boolean(joinUrl)}
            onJoin={handleJoin}
            onCancel={handleCancel}
            onClose={onClose}
            onExited={onExited}
        />
    )
}
