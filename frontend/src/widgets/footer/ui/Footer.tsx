import classNames from 'classnames'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { FOOTER_CONTACTS } from '@/widgets/footer/ui/footerContacts.tsx'
import {
    clientLinks,
    legalLinks,
    specialistLinks,
    type LegalLinkKey,
} from '@/widgets/footer/ui/footerLinks.ts'
import { footerNavigationItems } from '@/widgets/header/model/navigation.ts'

import { Container } from '@/shared/ui/Container'
import { LogoIcon } from '@/shared/ui/Icons'

import './Footer.scss'
import { type LegalDocumentKey, LegalDocumentModal } from './LegalDocumentModal.tsx'

type Props = {
    variant?: 'default' | 'page'
}

type LegalDocumentState = {
    key: LegalDocumentKey
    open: boolean
}

const isLegalDocumentKey = (key: LegalLinkKey): key is LegalDocumentKey =>
    key === 'privacy' || key === 'cookiePolicy' || key === 'userAgreement'

export const Footer = ({ variant = 'default' }: Props) => {
    const currentYear = new Date().getFullYear()
    const isPage = variant === 'page'

    const { t: tAccessibility } = useTranslation('accessibility')
    const { t: tNavigation } = useTranslation('navigation')
    const { t: tFooter } = useTranslation('footer')

    const [legalDocument, setLegalDocument] = useState<LegalDocumentState | null>(null)

    const closeLegalDocument = () => {
        setLegalDocument((current) => (current ? { ...current, open: false } : null))
    }

    return (
        <footer
            className={classNames('footer', { 'footer--page': isPage })}
            aria-label={tAccessibility('footer')}
        >
            <Container className="footer__container">
                <div className="footer__top">
                    <div className="footer__information">
                        <Link
                            className="footer__logo"
                            to="/"
                            aria-label={tAccessibility('homeLink')}
                        >
                            <LogoIcon
                                variant="footer"
                                className="footer__logo-icon"
                                aria-hidden="true"
                            />
                        </Link>

                        <p className="footer__description">
                            <span>{tFooter('description.first')}</span>{' '}
                            <span className="footer__description-second">
                                {tFooter('description.second')}
                            </span>
                        </p>

                        {!isPage && (
                            <ul className="footer__contacts">
                                {FOOTER_CONTACTS.map(({ id, label, href, icon }) => (
                                    <li className="footer__contact-item" key={id}>
                                        <a className="footer__contact-link" href={href}>
                                            <span
                                                className="footer__contact-icon"
                                                aria-hidden="true"
                                            >
                                                {icon}
                                            </span>

                                            <span>{label}</span>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    {!isPage && (
                        <>
                            <nav
                                className="footer__column footer__column--navigation"
                                aria-labelledby="footer-navigation-title"
                            >
                                <h2 className="footer__title" id="footer-navigation-title">
                                    {tFooter('sections.navigation')}
                                </h2>

                                <ul className="footer__links">
                                    {footerNavigationItems.map(({ href, key }) => (
                                        <li key={href}>
                                            <a href={href}>{tNavigation(key)}</a>
                                        </li>
                                    ))}
                                </ul>
                            </nav>

                            <nav
                                className="footer__column footer__column--clients"
                                aria-labelledby="footer-clients-title"
                            >
                                <h2 className="footer__title" id="footer-clients-title">
                                    {tFooter('sections.clients')}
                                </h2>

                                <ul className="footer__links">
                                    {clientLinks.map(({ key, href }) => (
                                        <li key={href}>
                                            <a href={href}>{tFooter(`clients.${key}`)}</a>
                                        </li>
                                    ))}
                                </ul>
                            </nav>

                            <nav
                                className="footer__column footer__column--specialists"
                                aria-labelledby="footer-specialists-title"
                            >
                                <h2 className="footer__title" id="footer-specialists-title">
                                    {tFooter('sections.specialists')}
                                </h2>

                                <ul className="footer__links">
                                    {specialistLinks.map(({ key, href }) => (
                                        <li key={href}>
                                            <a href={href}>{tFooter(`specialists.${key}`)}</a>
                                        </li>
                                    ))}
                                </ul>
                            </nav>

                            <nav
                                className="footer__legal"
                                aria-label={tAccessibility('footerLegalNavigation')}
                            >
                                <ul className="footer__legal-links">
                                    {legalLinks.map(({ key, href }) => (
                                        <li className="footer__legal-item" key={href}>
                                            {isLegalDocumentKey(key) ? (
                                                <button
                                                    type="button"
                                                    className="footer__legal-trigger"
                                                    aria-haspopup="dialog"
                                                    onClick={() =>
                                                        setLegalDocument({ key, open: true })
                                                    }
                                                >
                                                    {tFooter(`legal.${key}`)}
                                                </button>
                                            ) : (
                                                <a href={href}>{tFooter(`legal.${key}`)}</a>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </nav>
                        </>
                    )}
                </div>

                <div className="footer__bottom">
                    {!isPage && (
                        <aside className="footer__warning" aria-labelledby="footer-warning-title">
                            <h2 className="footer__warning-title" id="footer-warning-title">
                                <span aria-hidden="true">⚕</span>
                                {tFooter('warning.title').replace(/:$/, '')}
                            </h2>

                            <p className="footer__warning-text">{tFooter('warning.text')}</p>

                            <p className="footer__warning-text">
                                {tFooter('warning.emergencyIntro')}{' '}
                                <span className="footer__warning-phone">
                                    {tFooter('warning.phone')}
                                </span>{' '}
                                {tFooter('warning.afterPhone')}
                            </p>
                        </aside>
                    )}

                    <p className="footer__copyright">
                        © {currentYear} {tFooter('copyright')}
                    </p>
                </div>
            </Container>

            {legalDocument && (
                <LegalDocumentModal
                    documentKey={legalDocument.key}
                    open={legalDocument.open}
                    onClose={closeLegalDocument}
                    onExited={() => setLegalDocument(null)}
                />
            )}
        </footer>
    )
}
