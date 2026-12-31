import { useTranslation } from 'react-i18next'

import { Container } from '@/shared/ui/Container'
import { Header } from '@/widgets/header'
import { BackButton } from '@/shared/ui/Buttons'
import { PageLoadingOverlay } from '@/shared/ui/PageLoadingOverlay'

import { usePaymentCancel } from './model/usePaymentCancel.ts'

import './PaymentCancelPage.scss'
import { PaymentCancelContent } from './ui/PaymentCancelContent'
import { MinimalFooter } from '@/widgets/footer'

export const PaymentCancelPage = () => {
    const { t } = useTranslation('paymentCancel')
    const paymentCancel = usePaymentCancel()

    return (
        <div className="payment-cancel-page">
            <Header variant="page" />

            <main className="payment-cancel-page__main">
                <Container className="payment-cancel-page__container">
                    <BackButton className="payment-cancel-page__back" />

                    <PaymentCancelContent {...paymentCancel} />
                </Container>
            </main>
            <MinimalFooter />
            <PageLoadingOverlay
                open={paymentCancel.isPaymentLoading}
                message={t('states.redirecting')}
            />
        </div>
    )
}
