import type { ModalState } from './modalSlice'

type State = {
    modal: ModalState
}

export const selectActiveModal = (state: State) => state.modal.active

export const selectIsModalClosing = (state: State) => state.modal.isClosing
