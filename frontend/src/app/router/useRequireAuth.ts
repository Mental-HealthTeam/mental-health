import { useAppSelector } from '../hooks.ts'
import { useMeQuery } from '@/shared/api/authApi.ts'

export const useRequireAuth = () => {
    const sessionExpired = useAppSelector((state) => state.auth.sessionExpired)
    const {
        data: user,
        error,
        isFetching,
        isLoading,
        refetch,
    } = useMeQuery(undefined, {
        refetchOnMountOrArgChange: true,
    })

    if (isLoading || (sessionExpired && isFetching)) {
        return { status: 'checking' } as const
    }

    if (sessionExpired || (error && 'status' in error && error.status === 401)) {
        return {
            status: 'unauthenticated',
            reason: user ? 'session-expired' : 'authentication-required',
        } as const
    }

    if (error || !user) {
        return { status: 'error', refetch } as const
    }

    return { status: 'authenticated' } as const
}
