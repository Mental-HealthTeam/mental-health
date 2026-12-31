import { useEffect, useLayoutEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useClientProfileQuery } from '@/entities/client'
import { AiChat } from '@/widgets/ai-chat'
import { Footer } from '@/widgets/footer'
import { Header, cabinetClientNavigationItems } from '@/widgets/header'

import { BackButton } from '@/shared/ui/Buttons'
import { Container } from '@/shared/ui/Container'
import { trackEvent } from '@/shared/lib/analytics.ts'
import { SpecialistCard } from '@/widgets/specialist-card'
import './ClientCabinetPage.scss'
import { ClientSessionsTable } from './ui/ClientSessionsTable.tsx'
import { ClientProfileCard, type ClientRequest } from './ui/ClientProfileCard.tsx'
import { ClientProfileCardSkeleton } from '@/shared/ui/ProfileCardSkeleton'

export const ClientCabinetPage = () => {
    const { t } = useTranslation('clientCabinet')
    const navigate = useNavigate()
    const hasTrackedView = useRef(false)

    const { data: profile, isLoading, isError, refetch } = useClientProfileQuery()

    const requests: ClientRequest[] = (profile?.topics ?? []).map((code) => ({
        code,
        isActive: true,
    }))

    useLayoutEffect(() => {
        window.scrollTo({ top: 0, behavior: 'instant' })
    }, [])

    useEffect(() => {
        if (hasTrackedView.current) {
            return
        }

        hasTrackedView.current = true
        trackEvent({ event: 'client_cabinet_viewed' })
    }, [])

    const handleJoinSession = () => {
        trackEvent({ event: 'client_session_link_clicked' })
    }

    return (
        <div className="client-cabinet-page">
            <Header variant="page" navigationItems={cabinetClientNavigationItems} />

            <main className="client-cabinet-page__main">
                <Container className="client-cabinet-page__container">
                    <BackButton className="client-cabinet-page__back" />

                    <h1 className="client-cabinet-page__title">{t('title')}</h1>

                    <div className="client-cabinet-page__sections">
                        {isLoading && !profile && <ClientProfileCardSkeleton />}

                        {isError && (
                            <div role="alert">
                                <p>{t('profile.loadError')}</p>
                                <button type="button" onClick={() => void refetch()}>
                                    {t('profile.retry')}
                                </button>
                            </div>
                        )}

                        {profile && !isError && (
                            <ClientProfileCard
                                isLoading={isLoading}
                                name={profile.name}
                                email={profile.email}
                                telegram={profile.telegram}
                                avatarUrl={profile.avatar_url}
                                requests={requests}
                                onEditProfile={() => navigate('/cabinet/settings')}
                            />
                        )}

                        <ClientSessionsTable
                            isLoading={isLoading}
                            onJoinSession={handleJoinSession}
                        />
                    </div>
                </Container>
            </main>

            <Footer variant="page" />
            <AiChat SpecialistCard={SpecialistCard} />
        </div>
    )
}
