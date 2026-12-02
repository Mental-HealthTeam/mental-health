import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import { Footer } from '../../components/Footer'
import { Header } from '../../components/Header'
import { Container } from '../../components/Container'
import { AiChat } from '../../components/AiChat'
import { SpecialistProfileCard } from '../../components/specialist/SpecialistProfileCard'
import { ProfileTabs } from '../../components/specialist/ProfileTabs'
import { MySessions } from './components/MySessions'
import { OutlineButton } from '../../components/UI/Buttons'
import { BackButton } from '../../components/UI/Buttons/BackButton'

import './SpecialistCabinet.scss'
import { useMeQuery } from '../../services/authApi'
import { localizeProfile } from '../../utils/localizeProfile'
import { useGetSpecialistMeQuery } from '../../services/specialistProfileApi'
import { ClientProfileCardSkeleton } from '../../components/ClientProfileCard/ClientProfileCardSkeleton'
import { cabinetSpecialistNavigationItems } from '../../constants/navigation'

export const SpecialistCabinet = () => {
    const navigate = useNavigate()
    const { t, i18n } = useTranslation(['specialistCabinet'])
    const {
        data: profile,
        isError: isErrorPsychologist,
        isLoading: isLoadingPsychologist,
        refetch: refetchProfile,
    } = useGetSpecialistMeQuery({ lang: i18n.language })

    const {
        data: me,
        isError: isErrorMe,
        isLoading: isLoadingMe,
        refetch: refetchMe,
    } = useMeQuery()

    const isLoading = isLoadingPsychologist || isLoadingMe
    const isError = isErrorPsychologist || isErrorMe

    const handleRetry = () => {
        if (isErrorPsychologist) void refetchProfile()
        if (isErrorMe) void refetchMe()
    }

    const specialist = useMemo(() => {
        if (!profile || !me) return undefined

        return {
            ...localizeProfile(profile, i18n.language),
            full_name: me.name ?? '',
            avatar_url: me.avatar_url,
            session_minutes: profile.session_minutes ?? 50,
        }
    }, [profile, me, i18n.language])

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'instant' })
    }, [])

    return (
        <div className="specialist-cabinet">
            <Header variant="page" navigationItems={cabinetSpecialistNavigationItems} />

            <main className="specialist-cabinet__content">
                <Container className="specialist-cabinet__container">
                    <BackButton />

                    {isLoading && !specialist && <ClientProfileCardSkeleton />}
                    {isError && !specialist && (
                        <div role="alert">
                            <p>{t('loadError')}</p>
                            <button type="button" onClick={() => handleRetry()}>
                                {t('retry')}
                            </button>
                        </div>
                    )}
                    {specialist && (
                        <>
                            <h1 className="specialist-cabinet__title">{t('title')}</h1>

                            <SpecialistProfileCard
                                className="specialist-cabinet__specialist-card"
                                specialist={specialist}
                                actions={
                                    <OutlineButton
                                        type="button"
                                        className="specialist-cabinet__button"
                                        variant="secondary"
                                        fullWidth
                                        onClick={() => navigate('/specialist/settings/profile')}
                                    >
                                        {t('settingsProfile')}
                                    </OutlineButton>
                                }
                            />

                            <ProfileTabs
                                className="specialist-cabinet__profile-tabs"
                                specialist={specialist}
                            />

                            <MySessions className="specialist-cabinet__my-sessions" />
                        </>
                    )}
                </Container>
            </main>

            <Footer variant="page" />

            <AiChat />
        </div>
    )
}
