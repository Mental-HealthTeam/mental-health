import { Outlet } from 'react-router-dom'

import { PageTransition } from '@/shared/ui/PageTransition'
import { BookingModalProvider } from '@/features/book-session'

export const RootLayout = () => (
    <BookingModalProvider>
        <PageTransition>
            <Outlet />
        </PageTransition>
    </BookingModalProvider>
)
