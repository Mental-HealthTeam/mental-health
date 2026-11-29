import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import classNames from 'classnames'

import { useAppDispatch } from '../../app/hooks'
import { openAiChat } from '../../app/store/slices/aiChatSlice'
import { headerNavigationItems } from '../../constants/navigation'

import { Container } from '../Container'
import { LanguageSwitcher } from '../LanguageSwitcher'
import { OutlineButton, PrimaryButton } from '../UI/Buttons'
import { ArrowIcon, CloseIcon, LogoIcon, MenuIcon, SparkIcon } from '../UI/Icons'

import './Header.scss'
import { useMeQuery } from '../../services/authApi'
import { UserMenu } from '../UserMenu'

type Props = {
    variant?: 'landing' | 'page'
    className?: string
}

const MENU_CLOSE_MS = 320

export const Header = ({ variant = 'landing', className }: Props) => {
    const dispatch = useAppDispatch()
    const { data: user, isLoading } = useMeQuery()
    const navigate = useNavigate()

    const sentinelRef = useRef<HTMLDivElement>(null)
    const [isScrolled, setIsScrolled] = useState(false)

    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [activeHref, setActiveHref] = useState('#about')

    const { t: tActions } = useTranslation('actions')
    const { t: tAccessibility } = useTranslation('accessibility')
    const { t: tNavigation } = useTranslation('navigation')

    const currentYear = new Date().getFullYear()

    const closeMenu = () => {
        setIsMenuOpen(false)
    }

    const toggleMenu = () => {
        setIsMenuOpen((currentValue) => !currentValue)
    }

    const handleNavigation = (href: string) => {
        const target = document.querySelector(href)
        if (!target) return

        const scrollToTarget = () => target.scrollIntoView({ behavior: 'smooth' })

        if (isMenuOpen) {
            closeMenu()
            window.setTimeout(scrollToTarget, MENU_CLOSE_MS + 50)
        } else {
            scrollToTarget()
        }
    }

    const handleRouteNavigation = (path: string) => {
        closeMenu()
        navigate(path)
    }

    const handleOpenChat = () => {
        closeMenu()
        dispatch(openAiChat())
    }

    useEffect(() => {
        const el = sentinelRef.current
        if (!el) return
        const observer = new IntersectionObserver(
            ([entry]) => setIsScrolled(!entry.isIntersecting),
            { threshold: 0 },
        )
        observer.observe(el)
        return () => observer.disconnect()
    }, [])

    useEffect(() => {
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setIsMenuOpen(false)
            }
        }

        window.addEventListener('keydown', handleEscape)

        return () => {
            window.removeEventListener('keydown', handleEscape)
        }
    }, [])

    useEffect(() => {
        const sections = headerNavigationItems
            .map(({ href }) => document.querySelector(href))
            .filter((section): section is Element => Boolean(section))

        if (sections.length === 0) {
            return
        }

        const observer = new IntersectionObserver(
            (entries) => {
                const visibleSection = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort(
                        (firstEntry, secondEntry) =>
                            secondEntry.intersectionRatio - firstEntry.intersectionRatio,
                    )[0]

                if (visibleSection) {
                    setActiveHref(`#${visibleSection.target.id}`)
                }
            },
            {
                root: null,
                rootMargin: '-30% 0px -60% 0px',
                threshold: 0,
            },
        )

        sections.forEach((section) => {
            observer.observe(section)
        })

        return () => {
            observer.disconnect()
        }
    }, [])

    return (
        <>
            <div ref={sentinelRef} aria-hidden style={{ height: 0.1 }} />
            <header
                className={classNames('header', `header--${variant}`, className, {
                    'header--scrolled': isScrolled,
                })}
            >
                <Container
                    className={classNames('header__container', {
                        'header__container--menu-open': isMenuOpen,
                    })}
                >
                    <div className="header__top">
                        <button
                            className="header__logo"
                            type="button"
                            aria-label={tAccessibility('homeLink')}
                            onClick={() => handleRouteNavigation('/')}
                        >
                            <LogoIcon variant="header" className="header__logo-icon" />
                        </button>

                        <div className="header__content">
                            <nav
                                className="header__navigation"
                                aria-label={tAccessibility('mainNavigation')}
                            >
                                <ul className="header__navigation-list">
                                    {headerNavigationItems.map(({ href, key }) => {
                                        const isActive = activeHref === href

                                        return (
                                            <li key={href}>
                                                <button
                                                    className={classNames(
                                                        'header__navigation-link',
                                                        {
                                                            'header__navigation-link--active':
                                                                isActive,
                                                        },
                                                    )}
                                                    type="button"
                                                    aria-current={isActive ? 'location' : undefined}
                                                    onClick={() => handleNavigation(href)}
                                                >
                                                    {tNavigation(key)}
                                                </button>
                                            </li>
                                        )
                                    })}
                                </ul>
                            </nav>

                            <div className="header__actions">
                                <PrimaryButton
                                    className="header__ai-button"
                                    startIcon={<SparkIcon />}
                                    endIcon={
                                        <span className="header__ai-arrow">
                                            <ArrowIcon width={14} height={14} />
                                        </span>
                                    }
                                    aria-label={tActions('findPsychologist')}
                                    onClick={handleOpenChat}
                                >
                                    <span className="header__ai-label">
                                        {tActions('findPsychologist')}
                                    </span>
                                </PrimaryButton>

                                <span className="header__divider" aria-hidden="true" />

                                {isLoading ? (
                                    <div className="header__auth-placeholder" aria-hidden="true" />
                                ) : user ? (
                                    <>
                                        <UserMenu
                                            className="header__user-menu header__user-menu--full"
                                            variant="full"
                                            user={user}
                                        />
                                        <UserMenu
                                            className="header__user-menu header__user-menu--compact"
                                            variant="compact"
                                            user={user}
                                        />
                                    </>
                                ) : (
                                    <OutlineButton
                                        className="header__login-button"
                                        variant="tertiary"
                                        onClick={() => handleRouteNavigation('/sign-in')}
                                    >
                                        {tActions('login')}
                                    </OutlineButton>
                                )}

                                <span className="header__divider" aria-hidden="true" />

                                <LanguageSwitcher className="header__language-switcher" />

                                <button
                                    className={classNames('header__menu-button', {
                                        'header__menu-button--open': isMenuOpen,
                                    })}
                                    type="button"
                                    aria-label={
                                        isMenuOpen
                                            ? tAccessibility('closeMenu')
                                            : tAccessibility('openMenu')
                                    }
                                    aria-expanded={isMenuOpen}
                                    aria-controls="header-mobile-menu"
                                    onClick={toggleMenu}
                                >
                                    <span
                                        className={classNames('header__menu-icon', {
                                            'header__menu-icon--hidden': isMenuOpen,
                                        })}
                                        aria-hidden="true"
                                    >
                                        <MenuIcon />
                                    </span>

                                    <span
                                        className={classNames('header__close-icon', {
                                            'header__close-icon--visible': isMenuOpen,
                                        })}
                                        aria-hidden="true"
                                    >
                                        <CloseIcon />
                                    </span>
                                </button>
                            </div>
                        </div>
                    </div>

                    <div
                        className={classNames('header__mobile-menu', {
                            'header__mobile-menu--open': isMenuOpen,
                        })}
                        id="header-mobile-menu"
                        inert={!isMenuOpen}
                    >
                        <div className="header__mobile-menu-inner">
                            {user && (
                                <div className="header__region-mobile-user-menu">
                                    <UserMenu
                                        user={user}
                                        noBackground
                                        className="header__mobile-user-menu"
                                    />
                                </div>
                            )}
                            <nav
                                className="header__mobile-navigation"
                                aria-label={tAccessibility('mainNavigation')}
                            >
                                <ul className="header__mobile-navigation-list">
                                    {headerNavigationItems.map(({ href, key }) => {
                                        const isActive = activeHref === href

                                        return (
                                            <li key={href}>
                                                <button
                                                    className={classNames(
                                                        'header__mobile-navigation-link',
                                                        {
                                                            'header__mobile-navigation-link--active':
                                                                isActive,
                                                        },
                                                    )}
                                                    type="button"
                                                    aria-current={isActive ? 'location' : undefined}
                                                    onClick={() => handleNavigation(href)}
                                                >
                                                    {tNavigation(key)}
                                                </button>
                                            </li>
                                        )
                                    })}
                                </ul>
                            </nav>

                            <div className="header__mobile-language">
                                <span className="header__mobile-language-label">
                                    {tNavigation('languageLabel')}
                                </span>

                                <LanguageSwitcher className="header__mobile-language-switcher" />
                            </div>

                            <p className="header__mobile-copyright">
                                Mental Health Platform © {currentYear}
                            </p>
                        </div>
                    </div>
                </Container>
            </header>
        </>
    )
}
