export type NavigationKey =
    | 'home'
    | 'about'
    | 'psychologists'
    | 'howItWorks'
    | 'reviews'
    | 'contact'
    | 'allSpecialists'
    | 'editProfile'
    | 'specialistProfile'
    | 'specialistInfo'
    | 'catalogSearch'
    | 'catalogList'

export type NavigationItem = {
    key: NavigationKey
    href: string
}

export type HeaderNavigationItem =
    | { type: 'anchor'; key: NavigationKey; href: string }
    | { type: 'route'; key: NavigationKey; path: string }

export type HeaderAnchorItem = Extract<HeaderNavigationItem, { type: 'anchor' }>

export const headerNavigationItems: HeaderNavigationItem[] = [
    { type: 'anchor', key: 'about', href: '#about' },
    { type: 'anchor', key: 'psychologists', href: '#psychologists' },
    { type: 'anchor', key: 'howItWorks', href: '#how-it-works' },
    { type: 'anchor', key: 'contact', href: '#contact' },
]

export const cabinetClientNavigationItems: HeaderNavigationItem[] = [
    { type: 'route', key: 'allSpecialists', path: '/catalog' },
    { type: 'route', key: 'editProfile', path: '/cabinet/settings' },
]

export const cabinetSpecialistNavigationItems: HeaderNavigationItem[] = [
    { type: 'route', key: 'allSpecialists', path: '/catalog' },
    { type: 'route', key: 'editProfile', path: '/specialist/settings/profile' },
]

export const specialistNavigationItems: HeaderNavigationItem[] = [
    { type: 'anchor', key: 'specialistProfile', href: '#profile' },
    { type: 'anchor', key: 'specialistInfo', href: '#info' },
]

export const catalogNavigationItems: HeaderNavigationItem[] = [
    { type: 'anchor', key: 'catalogSearch', href: '#search' },
    { type: 'anchor', key: 'catalogList', href: '#catalog' },
]

export const footerNavigationItems: NavigationItem[] = [
    { key: 'home', href: '#home' },
    { key: 'about', href: '#about' },
    { key: 'psychologists', href: '#psychologists' },
    { key: 'howItWorks', href: '#how-it-works' },
    { key: 'reviews', href: '#reviews' },
    { key: 'contact', href: '#contact' },
]
