import classNames from 'classnames'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useReducedMotion } from 'framer-motion'

import './MySessions.scss'
import type { SessionItem } from '../../../../shared/api/types/session.ts'
import { Tab } from '../../../../shared/ui/Tab'
import { SessionCard } from '../SessionCard/SessionCard'
import { getSessionKey, getSessionStatus, isVisibleSession } from '../../lib/session.ts'
import { formatDate } from '../../../../shared/lib/date.ts'
import { OutlineButton } from '../../../../shared/ui/Buttons'
import { useGetPsychologistSessionsQuery } from '../../../../entities/review/api/specialistProfileApi.ts'
import { MySessionsSkeleton } from './MySessionsSkeleton/MySessionsSkeleton'

type Props = {
    className?: string
}

type GroupSessions = {
    dayKey: string
    sessions: SessionItem[]
}

type ShowSessions = 'all' | 'available' | 'completed'

const FILTERS: ShowSessions[] = ['all', 'available', 'completed']

const DAYS_STEP = 4

const getDayKey = (value: string | Date): string => {
    const date = typeof value === 'string' ? new Date(value) : value
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}.${month}.${day}`
}

const getTime = (item: SessionItem): number => new Date(item.selected_time).getTime()

const groupSessionsByDate = (sessions: SessionItem[], ascending: boolean): GroupSessions[] => {
    const groupedSessions: GroupSessions[] = []

    sessions.forEach((session) => {
        const dayKey = getDayKey(session.selected_time)
        const group = groupedSessions.find((item) => item.dayKey === dayKey)

        if (group) {
            group.sessions.push(session)
        } else {
            groupedSessions.push({ dayKey, sessions: [session] })
        }
    })

    groupedSessions.forEach((group) => {
        group.sessions.sort((a, b) => getTime(a) - getTime(b))
    })

    return groupedSessions.sort((a, b) =>
        ascending ? a.dayKey.localeCompare(b.dayKey) : b.dayKey.localeCompare(a.dayKey),
    )
}

export const MySessions = ({ className }: Props) => {
    const { t, i18n } = useTranslation('session')
    const reduceMotion = Boolean(useReducedMotion())
    const [showSessions, setShowSessions] = useState<ShowSessions>('all')
    const [visibleDays, setVisibleDays] = useState(DAYS_STEP)

    const scrollRef = useRef<HTMLDivElement>(null)
    const nextDayIndexRef = useRef<number | null>(null)

    const lang: 'uk' | 'en' = i18n.resolvedLanguage?.startsWith('en') ? 'en' : 'uk'

    const {
        currentData: sessions,
        isFetching,
        isError,
        refetch,
    } = useGetPsychologistSessionsQuery({ lang })

    const isLoadingSessions = isFetching && !sessions
    const isErrorSessions = isError && !sessions && !isFetching
    const showContent = Boolean(sessions)

    const handleFilterChange = (filter: ShowSessions) => {
        if (filter === showSessions) return

        nextDayIndexRef.current = null
        setShowSessions(filter)
        setVisibleDays(DAYS_STEP)
    }

    const filteredSessions = useMemo(() => {
        if (!sessions) {
            return []
        }

        const visible = sessions.filter(isVisibleSession)

        if (showSessions === 'all') {
            return visible
        }

        return visible.filter((session) => getSessionStatus(session) === showSessions)
    }, [showSessions, sessions])

    const todayKey = getDayKey(new Date())

    const groupedSessions = useMemo(
        () => groupSessionsByDate(filteredSessions, showSessions === 'available'),
        [filteredSessions, showSessions],
    )

    const shownGroups = groupedSessions.slice(0, visibleDays)
    const hasMore = groupedSessions.length > visibleDays

    const handleShowMore = () => {
        nextDayIndexRef.current = shownGroups.length
        setVisibleDays((prev) => prev + DAYS_STEP)
    }

    useLayoutEffect(() => {
        const container = scrollRef.current
        const dayIndex = nextDayIndexRef.current
        nextDayIndexRef.current = null

        if (!container || dayIndex === null) return

        const day = container.querySelectorAll<HTMLElement>('.my-sessions__day')[dayIndex]
        if (!day) return

        day.scrollIntoView({
            behavior: reduceMotion ? 'instant' : 'smooth',
            block: 'nearest',
            inline: 'nearest',
        })
    }, [reduceMotion, visibleDays])

    return (
        <div className={classNames('my-sessions', className)}>
            <div className="my-sessions__heading">
                <h2 className="my-sessions__title">{t('title')}</h2>
            </div>

            <div className="my-sessions__filter-tabs">
                {FILTERS.map((filter) => (
                    <Tab
                        key={filter}
                        isActive={showSessions === filter}
                        className="my-sessions__item"
                        onClick={() => handleFilterChange(filter)}
                    >
                        {t(`filters.${filter}`)}
                    </Tab>
                ))}
            </div>

            {isLoadingSessions && <MySessionsSkeleton />}

            {isErrorSessions && (
                <div className="my-sessions__status my-sessions__status--error" role="alert">
                    <p>{t('loadError')}</p>
                    <OutlineButton type="button" variant="secondary" onClick={() => void refetch()}>
                        {t('retry')}
                    </OutlineButton>
                </div>
            )}

            {showContent && shownGroups.length !== 0 && (
                <>
                    <div
                        ref={scrollRef}
                        className="my-sessions__scroll"
                        role="region"
                        aria-label={t('listLabel')}
                        aria-busy={isFetching}
                        tabIndex={0}
                    >
                        <div className="my-sessions__days">
                            {shownGroups.map((group) => {
                                const isToday = group.dayKey === todayKey
                                const dateLabel = formatDate(
                                    group.sessions[0].selected_time,
                                    i18n.language,
                                )

                                return (
                                    <div className="my-sessions__day" key={group.dayKey}>
                                        <h3
                                            className={classNames('my-sessions__day-title', {
                                                'my-sessions__day-title--today': isToday,
                                            })}
                                        >
                                            {isToday ? t('today', { date: dateLabel }) : dateLabel}
                                        </h3>

                                        <div className="my-sessions__head" aria-hidden="true">
                                            <span>{t('tableHead.status')}</span>
                                            <span>{t('tableHead.time')}</span>
                                            <span>{t('tableHead.client')}</span>
                                            <span>{t('tableHead.actions')}</span>
                                        </div>

                                        <div className="my-sessions__list">
                                            {group.sessions.map((session) => (
                                                <SessionCard
                                                    key={getSessionKey(session)}
                                                    className="my-sessions__session-card"
                                                    session={session}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    {hasMore && (
                        <OutlineButton
                            className="my-sessions__more"
                            variant="secondary"
                            onClick={handleShowMore}
                        >
                            {t('showMore')}
                        </OutlineButton>
                    )}
                </>
            )}

            {showContent && groupedSessions.length === 0 && (
                <span className="my-sessions__no-sessions">{t('noSessions')}</span>
            )}
        </div>
    )
}
