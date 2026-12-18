import { useTranslation } from 'react-i18next'

import './MinimalFooter.scss'

export const MinimalFooter = () => {
    const { t } = useTranslation('footer')
    const year = new Date().getFullYear()

    return (
        <footer className="minimal-footer">
            <p className="minimal-footer__copyright">
                © {year} {t('copyright')}
            </p>
        </footer>
    )
}
