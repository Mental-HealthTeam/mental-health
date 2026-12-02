import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useBlocker, useNavigate } from 'react-router-dom'

import {
    ClientProfileForm,
    type ClientProfileSubmit,
    type ClientProfileValues,
} from '../../components/ClientProfileForm'
import { Container } from '../../components/Container'
import { Footer } from '../../components/Footer'
import { Header } from '../../components/Header'
import { BackButton } from '../../components/UI/Buttons'
import { ConfirmModal } from '../../components/UI/ConfirmModal'
import { PageLoadingOverlay } from '../../components/UI/PageLoadingOverlay'
import { cabinetClientNavigationItems } from '../../constants/navigation'
import {
    useDeleteAvatarMutation,
    useUpdateProfileMutation,
    useUploadAvatarMutation,
} from '../../services/authApi'
import { useClientProfileQuery } from '../../services/clientCabinetApi'
import type { UserProfile } from '../../types/auth'
import { trackEvent } from '../../utils/analytics'

import './ClientProfileSettingsPage.scss'

type ProfileEditorProps = {
    user: UserProfile
}

const getInitialValues = (user: UserProfile): ClientProfileValues => ({
    name: user.name ?? '',
    email: user.email,
    telegram: user.telegram ?? '',
    topics: user.topics ?? [],
    notifications: user.allow_notifications ?? false,
})

const ProfileEditor = ({ user }: ProfileEditorProps) => {
    const { t } = useTranslation('clientProfileSettings')
    const navigate = useNavigate()

    const [initialProfile] = useState(user)
    const [isDirty, setIsDirty] = useState(false)
    const allowLeaveRef = useRef(false)

    const [updateProfile] = useUpdateProfileMutation()
    const [uploadAvatar] = useUploadAvatarMutation()
    const [deleteAvatar] = useDeleteAvatarMutation()

    const blocker = useBlocker(() => isDirty && !allowLeaveRef.current)

    useEffect(() => {
        if (!isDirty) return

        const handleBeforeUnload = (event: BeforeUnloadEvent) => {
            if (allowLeaveRef.current) return

            event.preventDefault()
            event.returnValue = ''
        }

        window.addEventListener('beforeunload', handleBeforeUnload)

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload)
        }
    }, [isDirty])

    const handleSubmit = async (values: ClientProfileSubmit) => {
        await updateProfile({
            name: values.name,
            telegram: values.telegram.trim() || null,
            topics: values.topics,
            allow_notifications: values.notifications,
        }).unwrap()

        if (values.avatarFile) {
            await uploadAvatar(values.avatarFile).unwrap()
            trackEvent({ event: 'client_avatar_changed', action: 'upload' })
        } else if (values.removeAvatar) {
            await deleteAvatar().unwrap()
            trackEvent({ event: 'client_avatar_changed', action: 'remove' })
        }

        trackEvent({ event: 'client_profile_saved' })

        allowLeaveRef.current = true
        setIsDirty(false)

        navigate('/cabinet', { replace: true })
    }

    return (
        <>
            <ClientProfileForm
                initialValues={getInitialValues(initialProfile)}
                avatarUrl={initialProfile.avatar_url}
                onDirtyChange={setIsDirty}
                onSubmit={handleSubmit}
            />

            <ConfirmModal
                open={blocker.state === 'blocked'}
                title={t('unsavedChangesConfirm')}
                closeLabel={t('stayOnPage')}
                cancelLabel={t('stayOnPage')}
                confirmLabel={t('leaveWithoutSaving')}
                destructive
                onClose={() => blocker.reset?.()}
                onConfirm={() => blocker.proceed?.()}
            />
        </>
    )
}

export const ClientProfileSettingsPage = () => {
    const { t } = useTranslation('clientProfileSettings')
    const { data: user, isLoading, isError } = useClientProfileQuery()
    const hasTrackedSettingsView = useRef(false)

    const isProfileLoading = isLoading && !user

    useLayoutEffect(() => {
        window.scrollTo({ top: 0, behavior: 'instant' })
    }, [])

    useEffect(() => {
        if (hasTrackedSettingsView.current) {
            return
        }

        hasTrackedSettingsView.current = true
        trackEvent({ event: 'client_profile_settings_opened' })
    }, [])

    return (
        <div className="client-profile-settings-page">
            <Header variant="page" navigationItems={cabinetClientNavigationItems} />

            <main className="client-profile-settings-page__main" aria-busy={isProfileLoading}>
                <Container className="client-profile-settings-page__container">
                    <BackButton className="client-profile-settings-page__back" />

                    <h1 className="client-profile-settings-page__title">{t('title')}</h1>

                    {isError && !user && <p role="alert">{t('loadError')}</p>}

                    {user && <ProfileEditor key={user.id} user={user} />}
                </Container>
            </main>

            <Footer variant="page" />

            <PageLoadingOverlay open={isProfileLoading} message={t('loading')} />
        </div>
    )
}
