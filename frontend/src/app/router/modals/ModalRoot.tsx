import { closeModal, modalExited, selectActiveModal, selectIsModalClosing } from '@/shared/model'

import { useAppDispatch, useAppSelector } from '../../store/hooks.ts'
import { MODAL_REGISTRY } from './modalRegistry.tsx'

export const ModalRoot = () => {
    const dispatch = useAppDispatch()
    const activeModal = useAppSelector(selectActiveModal)
    const isClosing = useAppSelector(selectIsModalClosing)

    if (!activeModal) {
        return null
    }

    const lifecycleProps = {
        open: !isClosing,
        onClose: () => dispatch(closeModal(activeModal.id)),
        onExited: () => dispatch(modalExited(activeModal.id)),
    }

    switch (activeModal.type) {
        case 'legalDocument':
            return (
                <MODAL_REGISTRY.legalDocument
                    key={activeModal.id}
                    {...activeModal.props}
                    {...lifecycleProps}
                />
            )

        case 'cancelSession':
            return (
                <MODAL_REGISTRY.cancelSession
                    key={activeModal.id}
                    {...activeModal.props}
                    {...lifecycleProps}
                />
            )

        case 'sessionDetails':
            return (
                <MODAL_REGISTRY.sessionDetails
                    key={activeModal.id}
                    {...activeModal.props}
                    {...lifecycleProps}
                />
            )

        case 'bookingSlots':
            return (
                <MODAL_REGISTRY.bookingSlots
                    key={activeModal.id}
                    {...activeModal.props}
                    {...lifecycleProps}
                />
            )

        case 'resumeBooking':
            return (
                <MODAL_REGISTRY.resumeBooking
                    key={activeModal.id}
                    {...activeModal.props}
                    {...lifecycleProps}
                />
            )
    }
}
