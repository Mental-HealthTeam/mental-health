import { createBrowserRouter } from 'react-router-dom'

import { Home } from '@/pages/Home'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { PageLoadingOverlay } from '@/shared/ui/PageLoadingOverlay'

import { RootLayout } from './RootLayout.tsx'
import { RequireAuth } from './RequireAuth.tsx'

export const router = createBrowserRouter([
    {
        element: <RootLayout />,
        hydrateFallbackElement: <PageLoadingOverlay open />,
        children: [
            { path: '/', element: <Home /> },
            {
                path: '/psychologist-profile/:id',
                lazy: async () => ({
                    Component: (await import('@/pages/PsychologistProfile')).PsychologistProfile,
                }),
            },
            {
                element: <RequireAuth />,
                children: [
                    {
                        path: '/cabinet',
                        lazy: async () => ({
                            Component: (await import('@/pages/ClientCabinetPage'))
                                .ClientCabinetPage,
                        }),
                    },
                    {
                        path: '/cabinet/settings',
                        lazy: async () => ({
                            Component: (await import('@/pages/ClientProfileSettingsPage'))
                                .ClientProfileSettingsPage,
                        }),
                    },
                    {
                        path: '/specialist/cabinet',
                        lazy: async () => ({
                            Component: (await import('@/pages/SpecialistCabinet'))
                                .SpecialistCabinet,
                        }),
                    },
                    {
                        path: '/specialist/settings/profile',
                        lazy: async () => ({
                            Component: (await import('@/pages/SpecialistProfileSettingsPage'))
                                .SpecialistProfileSettingsPage,
                        }),
                    },
                ],
            },
            {
                path: '/catalog',
                lazy: async () => ({
                    Component: (await import('@/pages/CatalogPage')).CatalogPage,
                }),
            },
            {
                path: '/slot-unavailable',
                lazy: async () => ({
                    Component: (await import('@/pages/SlotUnavailablePage')).SlotUnavailablePage,
                }),
            },
            {
                path: '/payment/success',
                lazy: async () => ({
                    Component: (await import('@/pages/SuccessPage')).SuccessPage,
                }),
            },
            {
                path: '/payment/cancel',
                lazy: async () => ({
                    Component: (await import('@/pages/PaymentCancelPage')).PaymentCancelPage,
                }),
            },
            {
                path: '/sign-in',
                lazy: async () => ({
                    Component: (await import('@/pages/SignIn')).SignIn,
                }),
            },
            {
                path: '/sign-up',
                lazy: async () => ({
                    Component: (await import('@/pages/SignUp')).SignUp,
                }),
            },
            { path: '*', element: <NotFoundPage /> },
        ],
    },
])
