import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

import type { ContactFormFieldName } from './types.ts'

type Props = {
    name: ContactFormFieldName
    label: string
    placeholder: string
    value: string
    error?: string
    multiline?: boolean
    autoComplete?: string
    onChange: (field: ContactFormFieldName, value: string) => void
}

export const ContactFormField = ({
    name,
    label,
    placeholder,
    value,
    error,
    multiline = false,
    autoComplete,
    onChange,
}: Props) => {
    const prefersReducedMotion = useReducedMotion()
    const fieldId = `contact-${name}`
    const errorId = `${fieldId}-error`

    const fieldClassName = [
        'contact-section__input',
        multiline && 'contact-section__textarea',
        error && 'contact-section__input--error',
    ]
        .filter(Boolean)
        .join(' ')

    return (
        <div className="contact-section__field">
            <label className="contact-section__field-label" htmlFor={fieldId}>
                {label}
            </label>

            {multiline ? (
                <textarea
                    className={fieldClassName}
                    id={fieldId}
                    name={name}
                    value={value}
                    placeholder={placeholder}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? errorId : undefined}
                    onChange={(event) => onChange(name, event.target.value)}
                />
            ) : (
                <input
                    className={fieldClassName}
                    id={fieldId}
                    name={name}
                    type="text"
                    value={value}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? errorId : undefined}
                    onChange={(event) => onChange(name, event.target.value)}
                />
            )}

            <AnimatePresence initial={false}>
                {error && (
                    <motion.div
                        key="field-error"
                        className="contact-section__error-collapse"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                            duration: prefersReducedMotion ? 0 : 0.18,
                            ease: 'easeOut',
                        }}
                    >
                        <p id={errorId} className="contact-section__error" role="alert">
                            {error}
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
