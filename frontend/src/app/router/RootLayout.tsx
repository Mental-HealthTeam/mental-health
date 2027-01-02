import { Outlet } from 'react-router-dom'

import { PageTransition } from '@/shared/ui/PageTransition'
import { BookingModalProvider } from '@/features/book-session'
import { ModalRoot } from '@/app/router/modals/ModalRoot'

export const RootLayout = () => (
    <BookingModalProvider>
        <PageTransition>
            <Outlet />
        </PageTransition>

        <ModalRoot />
    </BookingModalProvider>
)
