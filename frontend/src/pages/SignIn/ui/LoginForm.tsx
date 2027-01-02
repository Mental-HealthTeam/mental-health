import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google'
import type { CredentialResponse } from '@react-oauth/google'
import classNames from 'classnames'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useGoogleLoginMutation, type UserPublic } from '@/shared/api'
import { OutlineButton } from '@/shared/ui/Buttons'
import { GoogleIcon, LogoIcon } from '@/shared/ui/Icons'

import './LoginForm.scss'

type Props = {
    className?: string
    showSessionExpired?: boolean
    onSuccess: (user: UserPublic) => void
    onRegisterClick: () => void
}

export const LoginForm = ({
    className,
    showSessionExpired = false,
    onSuccess,
    onRegisterClick,
}: Props) => {
    const { t } = useTranslation('login')
    const [googleLogin] = useGoogleLoginMutation()
    const [error, setError] = useState<string | null>(null)

    const hasError = error !== null

    const handleSuccess = async ({ credential }: CredentialResponse) => {
        if (!credential) {
            setError(t('errorGoogle'))
            return
        }

        setError(null)

        try {
            const user = await googleLogin({ credential }).unwrap()
            onSuccess(user)
        } catch (err) {
            const status = (err as { status?: number }).status
            setError(status === 403 ? t('errorOrigin') : t('errorEmail'))
        }
    }

    return (
        <div className={classNames('login-form', className)}>
            <LogoIcon variant="login" />
            <h1 className="login-form__title">{t('title')}</h1>

            <div
                className={classNames('login-form__card', { 'login-form__card--error': hasError })}
            >
                <h2
                    className={classNames('login-form__card-title', {
                        'login-form__card-title--error': hasError,
                    })}
                >
                    {hasError ? t('errorTitle') : t('cardTitle')}
                </h2>

                {showSessionExpired && (
                    <p className="login-form__session-notice" role="status">
                        {t('sessionExpired')}
                    </p>
                )}

                <div className="login-form__google">
                    <OutlineButton
                        className="login-form__google-fake"
                        tabIndex={-1}
                        aria-hidden="true"
                        startIcon={<GoogleIcon />}
                    >
                        {t('google')}
                    </OutlineButton>

                    <div className="login-form__google-real">
                        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
                            <GoogleLogin
                                onSuccess={handleSuccess}
                                onError={() => setError(t('errorGoogle'))}
                                size="large"
                                width="228"
                            />
                        </GoogleOAuthProvider>
                    </div>
                </div>

                {hasError ? (
                    <p className="login-form__error" role="alert">
                        {error}
                    </p>
                ) : (
                    <>
                        <p className="login-form__terms">{t('terms')}</p>

                        <div className="login-form__register">
                            <span className="login-form__register-text">{t('noAccount')}</span>
                            <OutlineButton
                                className="login-form__register-button"
                                variant="secondary"
                                onClick={onRegisterClick}
                            >
                                {t('register')}
                            </OutlineButton>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}
