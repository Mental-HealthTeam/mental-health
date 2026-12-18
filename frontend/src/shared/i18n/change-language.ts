import i18n from './config.ts'
import { saveLanguage } from './language-storage.ts'
import type { Language } from './constants.ts'

export const changeLanguage = async (language: Language) => {
    await i18n.changeLanguage(language)

    saveLanguage(language)
}
