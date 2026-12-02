import { useEffect, useLayoutEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'

import { AiChat } from '../../components/AiChat'
import { ClientSessionsTable } from '../../components/Catalog/ClientSessionsTable'
import { ClientProfileCard, type ClientRequest } from '../../components/ClientProfileCard'
import { ClientProfileCardSkeleton } from '../../components/ClientProfileCard/ClientProfileCardSkeleton'
import { Container } from '../../components/Container'
import { Footer } from '../../components/Footer'
import { Header } from '../../components/Header'
import { BackButton } from '../../components/UI/Buttons'
import { cabinetClientNavigationItems } from '../../constants/navigation'
import { useClientProfileQuery } from '../../services/clientCabinetApi'
import { trackEvent } from '../../utils/analytics'

import './ClientCabinetPage.scss'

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

    const handleEditProfile = () => {
        trackEvent({ event: 'client_profile_settings_opened' })
        navigate('/cabinet/settings')
    }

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
                                onEditProfile={handleEditProfile}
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
            <AiChat />
        </div>
    )
}
