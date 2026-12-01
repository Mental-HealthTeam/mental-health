import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useTranslation } from 'react-i18next'

import { ConfirmModal } from '../../../UI/ConfirmModal'

type Props = {
    retryBlocked: boolean
    open: boolean
    date: string
    time: string
    confirmNoRefund: boolean
    isCancelling: boolean
    error: string | null
    onConfirm: () => void
    onClose: () => void
    onExited: () => void
}

export const CancelSessionModal = ({
    retryBlocked,
    open,
    date,
    time,
    confirmNoRefund,
    isCancelling,
    error,
    onConfirm,
    onClose,
    onExited,
}: Props) => {
    const { t } = useTranslation('clientCabinet', {
        keyPrefix: 'sessionsTable.modal',
    })

    const reduceMotion = useReducedMotion()
    const transition = {
        duration: reduceMotion ? 0 : 0.2,
        ease: 'easeOut' as const,
    }

    const message = confirmNoRefund ? t('noRefundMessage') : t('cancelMessage', { date, time })
    const confirmAction = confirmNoRefund ? 'cancelWithoutRefund' : 'cancel'

    return (
        <ConfirmModal
            open={open}
            title={t('cancelTitle')}
            closeLabel={t('close')}
            cancelLabel={t('keep')}
            confirmLabel={t(isCancelling ? 'cancelling' : confirmAction)}
            destructive
            isPending={isCancelling}
            confirmDisabled={retryBlocked}
            onClose={onClose}
            onConfirm={onConfirm}
            onExited={onExited}
        >
            <div aria-live="polite" aria-atomic="true">
                <AnimatePresence initial={false} mode="wait">
                    <motion.p
                        key={confirmNoRefund ? 'no-refund' : 'confirm'}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={transition}
                    >
                        {message}
                    </motion.p>
                </AnimatePresence>
            </div>

            <div role="alert">
                {error && (
                    <motion.div
                        initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        transition={transition}
                        style={{ overflow: 'hidden' }}
                    >
                        <p>{error}</p>
                    </motion.div>
                )}
            </div>
        </ConfirmModal>
    )
}
