export { modalReducer, openModal, closeModal, modalExited } from './modalSlice'

export type {
    ModalType,
    ModalPayload,
    ModalPayloadMap,
    ActiveModal,
    LegalDocumentKey,
    CancelSessionModalPayload,
    SessionDetailsModalPayload,
    BookingSlotsModalPayload,
    ResumeBookingModalPayload,
} from './modalTypes'
export { selectActiveModal, selectIsModalClosing } from './modalSelectors'
