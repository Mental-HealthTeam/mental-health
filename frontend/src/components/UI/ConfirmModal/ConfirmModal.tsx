import type { ReactNode } from 'react'

import { ErrorButton, OutlineButton } from '../Buttons'
import { Modal } from '../Modal'

import './ConfirmModal.scss'

type Props = {
    open: boolean
    title: string
    closeLabel: string
    cancelLabel: string
    confirmLabel: string
    children?: ReactNode
    destructive?: boolean
    isPending?: boolean
    confirmDisabled?: boolean
    onClose: () => void
    onConfirm: () => void
    onExited?: () => void
}

export const ConfirmModal = ({
    open,
    title,
    closeLabel,
    cancelLabel,
    confirmLabel,
    children,
    destructive = false,
    isPending = false,
    confirmDisabled = false,
    onClose,
    onConfirm,
    onExited,
}: Props) => {
    const actionsDisabled = !open || isPending
    const confirmButtonProps = {
        disabled: actionsDisabled || confirmDisabled,
        'aria-busy': isPending,
        onClick: onConfirm,
    }

    return (
        <Modal
            open={open}
            title={title}
            closeLabel={closeLabel}
            className="confirm-modal"
            closeDisabled={actionsDisabled}
            onClose={onClose}
            onExited={onExited}
        >
            <div className="confirm-modal__content">
                {children && <div className="confirm-modal__body">{children}</div>}

                <OutlineButton variant="secondary" disabled={actionsDisabled} onClick={onClose}>
                    {cancelLabel}
                </OutlineButton>

                {destructive ? (
                    <ErrorButton {...confirmButtonProps}>{confirmLabel}</ErrorButton>
                ) : (
                    <OutlineButton variant="secondary" {...confirmButtonProps}>
                        {confirmLabel}
                    </OutlineButton>
                )}
            </div>
        </Modal>
    )
}
