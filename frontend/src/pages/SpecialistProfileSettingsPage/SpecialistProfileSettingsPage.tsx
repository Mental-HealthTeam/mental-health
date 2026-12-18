import { Container } from '@/shared/ui/Container'
import { Footer } from '@/widgets/footer'
import { Header } from '@/widgets/header'
import { BackButton } from '@/shared/ui/Buttons'
import './SpecialistProfileSettingsPage.scss'
import { SpecialistProfileForm } from './ui/SpecialistProfileForm.tsx'
import type {
    SpecialistProfileSubmit,
    SpecialistProfileValues,
} from './model/specialistProfile.types.ts'
import {
    useDeleteAvatarMutation,
    useMeQuery,
    useUpdateProfileMutation,
    useUploadAvatarMutation,
} from '@/shared/api/authApi.ts'
import { useTranslation } from 'react-i18next'

import type {
    SpecialistProfile,
    UpdateProfileBody,
} from '@/entities/specialist/modal/specialist.ts'
import { useBlocker, useNavigate } from 'react-router-dom'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
    useGetSpecialistMeQuery,
    useUpdateSpecialistProfileMutation,
} from '@/entities/review/api/specialistProfileApi.ts'
import { PageLoadingOverlay } from '@/shared/ui/PageLoadingOverlay'

import { cabinetSpecialistNavigationItems } from '@/widgets/header/model/navigation.ts'
import { ConfirmModal } from '@/shared/ui/Modal'

type ProfileEditorProps = {
    specialist: SpecialistProfile
}

const getInitialValues = (specialist: SpecialistProfile): SpecialistProfileValues => ({
    name: specialist.full_name ?? '',
    experience_years: specialist.experience_years?.toString() ?? '',
    price_per_hour: specialist.price_per_hour?.toString() ?? '',
    approach: specialist.bio.approach ?? '',
    about: specialist.bio.about ?? '',
    certificates: [...(specialist.certificates ?? []), ...(specialist.certificates_eng ?? [])],
    topics: specialist.topics ?? [],
})

const ProfileEditor = ({ specialist }: ProfileEditorProps) => {
    const { t } = useTranslation('specialistProfileSettings')
    const navigate = useNavigate()

    const [initialProfile] = useState(specialist)
    const [isDirty, setIsDirty] = useState(false)

    const allowLeaveRef = useRef(false)

    const [updateSpecialistProfile] = useUpdateSpecialistProfileMutation()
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
        return () => window.removeEventListener('beforeunload', handleBeforeUnload)
    }, [isDirty])

    const [updateMe] = useUpdateProfileMutation()

    const handleSubmit = async (values: SpecialistProfileSubmit) => {
        const scope = initialProfile.bio?.scope?.trim()

        const body: UpdateProfileBody = {
            bio: {
                about: values.about,
                approach: values.approach,
                ...(scope ? { scope } : {}),
            },
            experience_years: values.experience_years,
            price_per_hour: Number(values.price_per_hour),
            certificates: values.certificates,
            topics: values.topics,
        }

        await updateSpecialistProfile(body).unwrap()

        if (values.name !== (initialProfile.full_name ?? '')) {
            await updateMe({ name: values.name }).unwrap()
        }

        if (values.avatarFile) {
            await uploadAvatar(values.avatarFile).unwrap()
        } else if (values.removeAvatar) {
            await deleteAvatar().unwrap()
        }

        allowLeaveRef.current = true
        setIsDirty(false)
        navigate('/specialist/cabinet', { replace: true })
    }

    return (
        <>
            <SpecialistProfileForm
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

export const SpecialistProfileSettingsPage = () => {
    const { t, i18n } = useTranslation('specialistProfileSettings')

    const {
        data: profile,
        isError: isErrorPsychologist,
        isLoading: isLoadingPsychologist,
    } = useGetSpecialistMeQuery({ lang: i18n.language })

    const { data: me, isError: isErrorMe, isLoading: isLoadingMe } = useMeQuery()

    const isError = isErrorPsychologist || isErrorMe
    const isLoading = isLoadingPsychologist || isLoadingMe
    const isProfileLoading = isLoading && (!profile || !me)

    const specialist = useMemo<SpecialistProfile | undefined>(() => {
        if (!profile || !me) return undefined

        return {
            ...profile,
            full_name: me.name ?? '',
            avatar_url: me.avatar_url,
            session_minutes: profile.session_minutes ?? 50,
        }
    }, [profile, me])

    return (
        <div className="specialist-profile-settings">
            <Header variant="page" navigationItems={cabinetSpecialistNavigationItems} />

            <main className="specialist-profile-settings__content">
                <Container className="specialist-profile-settings__container">
                    <BackButton className="specialist-profile-settings__back" />

                    <h1 className="specialist-profile-settings__title">{t('title')}</h1>

                    {isError && !specialist && <p role="alert">{t('loadError')}</p>}

                    {specialist && (
                        <ProfileEditor key={specialist.psychologist_id} specialist={specialist} />
                    )}
                </Container>
            </main>

            <Footer variant="page" />

            <PageLoadingOverlay open={isProfileLoading} message={t('loading')} />
        </div>
    )
}
