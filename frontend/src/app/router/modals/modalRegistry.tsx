import type { ComponentType } from 'react'

import { LegalDocumentModal } from '@/widgets/footer'
import type { ModalPayloadMap, ModalType } from '@/shared/model'
import {
    CancelSessionModalContainer,
    SessionDetailsModalContainer,
} from '@/pages/ClientCabinetPage'
import { BookingSlotsModalContainer, ResumeBookingModalContainer } from '@/features/book-session'

type ModalLifecycleProps = {
    open: boolean
    onClose: () => void
    onExited: () => void
}

export const MODAL_REGISTRY = {
    legalDocument: LegalDocumentModal,
    cancelSession: CancelSessionModalContainer,
    sessionDetails: SessionDetailsModalContainer,
    bookingSlots: BookingSlotsModalContainer,
    resumeBooking: ResumeBookingModalContainer,
} satisfies {
    [K in ModalType]: ComponentType<ModalPayloadMap[K] & ModalLifecycleProps>
}
