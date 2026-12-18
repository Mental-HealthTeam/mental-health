import { skipToken } from '@reduxjs/toolkit/query'
import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useParams } from 'react-router-dom'

import { useAppDispatch } from '@/app/hooks.ts'
import { setSpecialistProfile } from '@/app/store/slices/specialistProfileSlice.ts'
import { AiChat } from '@/widgets/ai-chat'
import { BookingModalButton, PendingBookingButton } from '@/features/book-session'
import { Container } from '@/shared/ui/Container'
import { Footer } from '@/widgets/footer'
import { Header } from '@/widgets/header'
import { ProfileTabs } from '@/widgets/specialist-profile-tabs'
import { ProfileTabsSkeleton } from '@/widgets/specialist-profile-tabs'
import { SpecialistProfileCard } from '@/widgets/specialist-profile-card'
import { BackButton } from '@/shared/ui/Buttons'
import { Skeleton } from '@/shared/ui/Skeleton'
import { specialistNavigationItems } from '@/widgets/header/model/navigation.ts'
import { useGetPsychologistByIdQuery } from '@/entities/review/api/psychologistsApi.ts'
import { useGetPsychologistReviewsQuery } from '@/entities/specialist/api/reviewsApi.ts'
import { trackEvent, type SelectionSource } from '@/shared/lib/analytics.ts'

import './PsychologistProfile.scss'

export const PsychologistProfile = () => {
    const { t, i18n } = useTranslation(['specialistProfile', 'common', 'errors'])
    const { id } = useParams()
    const location = useLocation()
    const dispatch = useAppDispatch()
    const prefersReducedMotion = useReducedMotion()
    const lastTrackedView = useRef<string | null>(null)

    const lang: 'uk' | 'en' = i18n.resolvedLanguage?.startsWith('en') ? 'en' : 'uk'
    const selectionSource: SelectionSource =
        location.state?.selectionSource === 'ai' ? 'ai' : 'manual'
    const profileArgs = id ? { id, lang } : skipToken

    const { currentData, data, isFetching } = useGetPsychologistByIdQuery(profileArgs, {
        refetchOnMountOrArgChange: true,
        refetchOnFocus: true,
        refetchOnReconnect: true,
    })

    const {
        currentData: reviewsData,
        isFetching: reviewsFetching,
        isError: reviewsError,
        refetch,
    } = useGetPsychologistReviewsQuery(profileArgs)

    const reviewsLoading = reviewsFetching && !reviewsData

    const latestProfile = currentData ?? data
    const profile = latestProfile?.psychologist_id === id ? latestProfile : undefined
    const psychologistId = profile?.psychologist_id
    const isProfileLoading = isFetching && !profile
    const isLanguageLoading = Boolean(profile) && isFetching && !currentData

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'instant' })
    }, [id])

    useEffect(() => {
        if (profile) {
            dispatch(setSpecialistProfile(profile))
        }
    }, [dispatch, profile])

    useEffect(() => {
        if (!psychologistId) {
            return
        }

        const viewKey = `${location.key}:${psychologistId}`

        if (lastTrackedView.current === viewKey) {
            return
        }

        lastTrackedView.current = viewKey

        trackEvent({
            event: 'psychologist_card_viewed',
            psychologist_id: psychologistId,
            selection_source: selectionSource,
        })
    }, [location.key, psychologistId, selectionSource])

    const renderContent = () => {
        if (isProfileLoading) {
            return (
                <>
                    <h1 className="psychologist-profile__title">{t('page.title')}</h1>

                    <div
                        className="psychologist-profile__specialist-card"
                        role="status"
                        aria-label={t('common:loading')}
                        style={{ display: 'grid', width: '100%' }}
                    >
                        <Skeleton width="100%" height={320} radius={24} />
                    </div>

                    <ProfileTabsSkeleton className="psychologist-profile__profile-tabs" />
                </>
            )
        }

        if (!profile) {
            return <p role="alert">{t('errors:notFound')}</p>
        }

        return (
            <>
                <h1 className="psychologist-profile__title">{t('page.title')}</h1>

                <motion.div
                    initial={false}
                    animate={{ opacity: isLanguageLoading && !prefersReducedMotion ? 0.75 : 1 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: 'easeOut' }}
                    aria-busy={isLanguageLoading}
                    className="psychologist-profile__body"
                >
                    <SpecialistProfileCard
                        className="psychologist-profile__specialist-card"
                        specialist={profile}
                        actions={
                            <>
                                <BookingModalButton
                                    specialist={profile}
                                    slots={profile.mock_slots}
                                    selectionSource={selectionSource}
                                />
                                <PendingBookingButton psychologistId={profile.psychologist_id} />
                            </>
                        }
                    />

                    <ProfileTabs
                        specialist={profile}
                        showReviews
                        reviews={reviewsData?.items}
                        reviewsLoading={reviewsLoading}
                        reviewsError={reviewsError && !reviewsData}
                        onReviewsRetry={() => void refetch()}
                    />
                </motion.div>
            </>
        )
    }

    return (
        <div className="psychologist-profile">
            <Header
                key={profile ? 'loaded' : 'loading'}
                variant="page"
                navigationItems={specialistNavigationItems}
            />

            <main className="psychologist-profile__content">
                <Container className="psychologist-profile__container">
                    <BackButton />
                    {renderContent()}
                </Container>
            </main>

            <Footer variant="page" />
            <AiChat />
        </div>
    )
}
