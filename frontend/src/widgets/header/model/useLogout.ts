import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch } from '@/app/hooks.ts'
import { authApi, useLogoutMutation } from '@/shared/api/authApi.ts'

export const useLogout = () => {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const [logout, { isLoading }] = useLogoutMutation()
    const [logoutError, setLogoutError] = useState(false)

    const handleLogout = async () => {
        if (isLoading) return
        setLogoutError(false)
        try {
            await logout().unwrap()
        } catch (e) {
            if ((e as { status?: number }).status !== 401) {
                setLogoutError(true)
                return
            }
        }
        dispatch(authApi.util.resetApiState())
        navigate('/', { replace: true })
    }

    return { handleLogout, isLoggingOut: isLoading, logoutError }
}
