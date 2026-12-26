import type {
    ContactFormErrors,
    ContactFormValidationMessages,
    ContactFormValues,
} from './types.ts'

const EMAIL_REGEX = /^(?!\.)(?!.*\.\.)[A-Za-z0-9.]{6,30}@(gmail|googlemail)\.com$/
const TELEGRAM_REGEX = /^@?[A-Za-z0-9_]{5,32}$/

const MIN_NAME_LENGTH = 2
const MAX_NAME_LENGTH = 100
const MIN_MESSAGE_LENGTH = 10
const MAX_MESSAGE_LENGTH = 5000

export const validateContactForm = (
    values: ContactFormValues,
    messages: ContactFormValidationMessages,
): ContactFormErrors => {
    const errors: ContactFormErrors = {}

    const name = values.name.trim()
    const contact = values.contact.trim()
    const message = values.message.trim()
    const nameLength = Array.from(name).length
    const messageLength = Array.from(message).length

    if (!name) {
        errors.name = messages.nameRequired
    } else if (
        nameLength < MIN_NAME_LENGTH ||
        nameLength > MAX_NAME_LENGTH ||
        /[\r\n]/.test(name)
    ) {
        errors.name = messages.nameInvalid
    }

    if (!contact) {
        errors.contact = messages.contactRequired
    } else if (!EMAIL_REGEX.test(contact) && !TELEGRAM_REGEX.test(contact)) {
        errors.contact = messages.contactInvalid
    }

    if (!message) {
        errors.message = messages.messageRequired
    } else if (messageLength < MIN_MESSAGE_LENGTH || messageLength > MAX_MESSAGE_LENGTH) {
        errors.message = messages.messageInvalid
    }

    return errors
}
