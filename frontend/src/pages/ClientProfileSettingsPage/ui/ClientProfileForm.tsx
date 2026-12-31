import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'

import { trackEvent } from '@/shared/lib/analytics.ts'

import { PrimaryButton } from '@/shared/ui/Buttons'

import { ClientAvatarField } from './ClientAvatarField.tsx'
import { ClientPersonalFields } from './ClientPersonalFields.tsx'
import { ClientTopicsField } from './ClientTopicsField.tsx'
import { clientProfileSchema } from '../model/clientProfile.schema.ts'
import type {
    ClientProfileErrors,
    ClientProfileSubmit,
    ClientProfileValues,
    ClientTextField,
} from '../model/clientProfile.types.ts'

import './ClientProfileForm.scss'
import { useAvatar } from '@/features/edit-avatar'

export type { ClientProfileSubmit, ClientProfileValues } from '../model/clientProfile.types.ts'

type Props = {
    initialValues: ClientProfileValues
    avatarUrl?: string | null
    onSubmit: (values: ClientProfileSubmit) => Promise<void>
    onDirtyChange: (isDirty: boolean) => void
}

export const ClientProfileForm = ({
    initialValues,
    avatarUrl = null,
    onSubmit,
    onDirtyChange,
}: Props) => {
    const { t } = useTranslation('clientProfileSettings')
    const titleId = useId()

    const [values, setValues] = useState<ClientProfileValues>(() => ({
        ...initialValues,
        topics: [...new Set(initialValues.topics)],
    }))
    const [errors, setErrors] = useState<ClientProfileErrors>({})
    const [isSaving, setIsSaving] = useState(false)

    const submittingRef = useRef(false)
    const avatar = useAvatar(avatarUrl)

    const initialTopics = new Set(initialValues.topics)

    const isDirty =
        avatar.isDirty ||
        values.name !== initialValues.name ||
        values.email !== initialValues.email ||
        values.telegram !== initialValues.telegram ||
        values.notifications !== initialValues.notifications ||
        values.topics.length !== initialTopics.size ||
        values.topics.some((code) => !initialTopics.has(code))

    useEffect(() => {
        onDirtyChange(isDirty)
    }, [isDirty, onDirtyChange])

    const updateField = (field: ClientTextField, value: string) => {
        setValues((previous) => ({
            ...previous,
            [field]: value,
        }))

        setErrors((previous) => ({
            ...previous,
            [field]: undefined,
            submit: undefined,
        }))
    }

    const isTelegramAlreadyTaken = (error: unknown): boolean => {
        if (!error || typeof error !== 'object' || !('status' in error)) {
            return false
        }

        const apiError = error as FetchBaseQueryError

        if (apiError.status !== 409) {
            return false
        }

        const data = 'data' in apiError ? apiError.data : undefined

        return (
            typeof data === 'object' &&
            data !== null &&
            'code' in data &&
            data.code === 'TELEGRAM_ALREADY_TAKEN'
        )
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        if (submittingRef.current || avatar.isValidating || avatar.error) {
            return
        }

        const result = clientProfileSchema.safeParse(values)

        if (!result.success) {
            const nextErrors: ClientProfileErrors = {}

            for (const issue of result.error.issues) {
                const field = issue.path[0]

                if (
                    (field === 'name' || field === 'email' || field === 'telegram') &&
                    !nextErrors[field]
                ) {
                    nextErrors[field] = t(`errors.${field}`)

                    trackEvent({
                        event: 'client_profile_validation_failed',
                        field,
                        error_code: issue.code,
                    })
                }
            }

            setErrors(nextErrors)
            return
        }

        submittingRef.current = true
        setIsSaving(true)
        setErrors({})

        try {
            await onSubmit({
                ...values,
                ...result.data,
                avatarFile: avatar.avatarFile,
                removeAvatar: avatar.removeAvatar,
            })
        } catch (error) {
            if (isTelegramAlreadyTaken(error)) {
                setErrors({
                    telegram: t('errors.telegramTaken'),
                })
            } else {
                setErrors({
                    submit: t('errors.save'),
                })
            }
        } finally {
            submittingRef.current = false
            setIsSaving(false)
        }
    }

    return (
        <form
            className="client-profile-form"
            noValidate
            aria-busy={isSaving || avatar.isValidating}
            onSubmit={handleSubmit}
        >
            <fieldset className="client-profile-form__fieldset" disabled={isSaving}>
                <section className="client-profile-form__panel" aria-labelledby={titleId}>
                    <h2 className="client-profile-form__title" id={titleId}>
                        {t('personalData')}
                    </h2>

                    <div className="client-profile-form__data">
                        <ClientAvatarField avatar={avatar} />

                        <ClientPersonalFields
                            values={values}
                            errors={errors}
                            onChange={updateField}
                        />
                    </div>
                </section>

                <ClientTopicsField
                    selectedTopics={values.topics}
                    onChange={(topics) => {
                        setValues((previous) => ({
                            ...previous,
                            topics,
                        }))
                        setErrors((previous) => ({
                            ...previous,
                            submit: undefined,
                        }))
                    }}
                />

                <div className="client-profile-form__footer">
                    <label className="client-profile-form__consent">
                        <input
                            type="checkbox"
                            checked={values.notifications}
                            onChange={(event) => {
                                const notifications = event.target.checked

                                setValues((previous) => ({
                                    ...previous,
                                    notifications,
                                }))
                                setErrors((previous) => ({
                                    ...previous,
                                    submit: undefined,
                                }))
                            }}
                        />

                        <span>{t('notifications')}</span>
                    </label>

                    {errors.submit && (
                        <p className="client-profile-form__error" role="alert">
                            {errors.submit}
                        </p>
                    )}

                    <PrimaryButton
                        className="client-profile-form__save"
                        type="submit"
                        disabled={isSaving || avatar.isValidating || Boolean(avatar.error)}
                    >
                        {isSaving ? t('saving') : t('save')}
                    </PrimaryButton>
                </div>
            </fieldset>
        </form>
    )
}
