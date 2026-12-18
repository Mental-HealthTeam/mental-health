import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { type FormEvent, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useSendContactRequestMutation } from '@/pages/Home/api/contactApi.ts'

import { PrimaryButton } from '@/shared/ui/Buttons'
import { ArrowIcon } from '@/shared/ui/Icons'

import { ContactFormField } from './ContactFormField.tsx'
import { CONTACT_FORM_FIELDS } from './contactFormFields.ts'
import { validateContactForm } from './contactFormValidation.ts'

import type {
    ContactFormErrors,
    ContactFormFieldName,
    ContactFormValidationMessages,
    ContactFormValues,
} from './types.ts'

const INITIAL_VALUES: ContactFormValues = {
    name: '',
    contact: '',
    message: '',
}

export const ContactForm = () => {
    const { t } = useTranslation('contact')
    const prefersReducedMotion = useReducedMotion()
    const [sendContactRequest, { isLoading, isSuccess, isError, reset }] =
        useSendContactRequestMutation()
    const submittingRef = useRef(false)

    const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES)
    const [errors, setErrors] = useState<ContactFormErrors>({})

    const handleFieldChange = (field: ContactFormFieldName, value: string) => {
        setValues((currentValues) => ({
            ...currentValues,
            [field]: value,
        }))

        setErrors((currentErrors) => ({
            ...currentErrors,
            [field]: undefined,
        }))

        if (isSuccess || isError) {
            reset()
        }
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        if (submittingRef.current) {
            return
        }

        const validationMessages: ContactFormValidationMessages = {
            nameRequired: t('form.errors.nameRequired'),
            nameInvalid: t('form.errors.nameInvalid'),
            contactRequired: t('form.errors.contactRequired'),
            contactInvalid: t('form.errors.contactInvalid'),
            messageRequired: t('form.errors.messageRequired'),
            messageInvalid: t('form.errors.messageInvalid'),
        }

        const nextErrors = validateContactForm(values, validationMessages)
        setErrors(nextErrors)

        if (Object.keys(nextErrors).length > 0) {
            return
        }

        submittingRef.current = true

        try {
            const result = await sendContactRequest({
                name: values.name.trim(),
                contact: values.contact.trim(),
                message: values.message.trim(),
            })

            if ('data' in result) {
                setValues((currentValues) =>
                    currentValues === values ? INITIAL_VALUES : currentValues,
                )
            }
        } finally {
            submittingRef.current = false
        }
    }

    return (
        <div className="contact-section__form-wrapper">
            <h3 className="contact-section__form-title">{t('form.title')}</h3>

            <p className="contact-section__form-description">{t('form.description')}</p>

            <form className="contact-section__form" onSubmit={handleSubmit} noValidate>
                {CONTACT_FORM_FIELDS.map((field) => (
                    <ContactFormField
                        key={field.name}
                        name={field.name}
                        label={t(field.labelKey)}
                        placeholder={t(field.placeholderKey)}
                        value={values[field.name]}
                        error={errors[field.name]}
                        multiline={field.multiline}
                        autoComplete={field.autoComplete}
                        onChange={handleFieldChange}
                    />
                ))}

                <div className="contact-section__form-footer">
                    <PrimaryButton
                        className="contact-section__submit"
                        type="submit"
                        disabled={isLoading}
                        fullWidth
                        endIcon={<ArrowIcon />}
                    >
                        {t(isLoading ? 'form.submitting' : 'form.submit')}
                    </PrimaryButton>

                    <AnimatePresence initial={false}>
                        {(isSuccess || isError) && (
                            <motion.div
                                key="submit-feedback"
                                className="contact-section__feedback-collapse"
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{
                                    duration: prefersReducedMotion ? 0 : 0.18,
                                    ease: 'easeOut',
                                }}
                            >
                                <p
                                    className="contact-section__feedback"
                                    role={isError ? 'alert' : 'status'}
                                >
                                    {t(isError ? 'form.submitError' : 'form.submitSuccess')}
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <p className="contact-section__privacy">{t('form.privacy')}</p>
                </div>
            </form>
        </div>
    )
}
