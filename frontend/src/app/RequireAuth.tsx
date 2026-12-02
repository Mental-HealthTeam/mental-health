import { useTranslation } from 'react-i18next'
import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { OutlineButton } from '../components/UI/Buttons'
import { PageLoadingOverlay } from '../components/UI/PageLoadingOverlay'
import { useRequireAuth } from '../hooks/useRequireAuth'

export const RequireAuth = () => {
    const auth = useRequireAuth()
    const { pathname, search, hash } = useLocation()
    const { t } = useTranslation(['common', 'errors', 'clientCabinet'])

    if (auth.status === 'checking') {
        return <PageLoadingOverlay open message={t('loading')} />
    }

    if (auth.status === 'unauthenticated') {
        return (
            <Navigate
                to="/sign-in"
                replace
                state={{
                    from: pathname + search + hash,
                    reason: auth.reason,
                }}
            />
        )
    }

    if (auth.status === 'error') {
        return (
            <main>
                <p role="alert">{t('errors:loadError')}</p>
                <OutlineButton onClick={() => void auth.refetch()}>
                    {t('clientCabinet:profile.retry')}
                </OutlineButton>
            </main>
        )
    }

    return <Outlet />
}
