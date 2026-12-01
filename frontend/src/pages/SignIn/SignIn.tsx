import { Navigate, useLocation, useNavigate } from 'react-router-dom'

import { useAppSelector } from '../../app/hooks'
import { Container } from '../../components/Container'
import { LoginForm } from '../../components/LoginForm'
import { BackButton } from '../../components/UI/Buttons'
import { useMeQuery } from '../../services/authApi'
import type { Role } from '../../types/auth'

import './SignIn.scss'

type SignInState = {
    from?: string
    reason?: 'session-expired' | 'authentication-required'
}

const getHomePath = (role: Role) => {
    switch (role) {
        case 'client':
            return '/cabinet'
        case 'psychologist':
            return '/specialist/cabinet'
        default:
            return '/'
    }
}

export const SignIn = () => {
    const { data: user, isLoading, isError } = useMeQuery()
    const sessionExpired = useAppSelector((state) => state.auth.sessionExpired)
    const navigate = useNavigate()
    const location = useLocation()

    const state = location.state as SignInState | null
    const from = state?.from

    const returnPath =
        typeof from === 'string' &&
        from.startsWith('/') &&
        !from.startsWith('//') &&
        !from.includes('\\') &&
        from.split(/[?#]/)[0] !== '/sign-in'
            ? from
            : null

    if (isLoading) {
        return null
    }

    if (user && !sessionExpired && !isError) {
        return <Navigate to={returnPath ?? getHomePath(user.role)} replace />
    }

    return (
        <div className="sign-in">
            <main className="sign-in__content">
                <Container className="sign-in__container">
                    <BackButton />

                    <LoginForm
                        className="sign-in__login-form"
                        showSessionExpired={state?.reason === 'session-expired'}
                        onSuccess={(signedInUser) =>
                            navigate(
                                returnPath ??
                                    (signedInUser.role === 'psychologist'
                                        ? '/specialist/cabinet'
                                        : '/'),
                                { replace: true },
                            )
                        }
                        onRegisterClick={() =>
                            navigate('/sign-up', {
                                state: returnPath ? { from: returnPath } : undefined,
                            })
                        }
                    />
                </Container>
            </main>
        </div>
    )
}
