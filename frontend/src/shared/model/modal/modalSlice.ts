import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit'
import type { ActiveModal, ModalPayload } from './modalTypes'

export type ModalState = {
    active: ActiveModal | null
    pending: ActiveModal | null
    isClosing: boolean
}

const initialState: ModalState = {
    active: null,
    pending: null,
    isClosing: false,
}

const modalSlice = createSlice({
    name: 'modal',
    initialState,
    reducers: {
        openModal: {
            prepare: (payload: ModalPayload) => ({
                payload: {
                    ...payload,
                    id: nanoid(),
                },
            }),

            reducer: (state, action: PayloadAction<ActiveModal>) => {
                if (state.active) {
                    state.pending = action.payload
                    state.isClosing = true
                } else {
                    state.active = action.payload
                }
            },
        },

        closeModal: (state, action: PayloadAction<string>) => {
            if (state.active?.id === action.payload) {
                state.isClosing = true
            }
        },

        modalExited: (state, action: PayloadAction<string>) => {
            if (state.active?.id !== action.payload || !state.isClosing) {
                return
            }

            state.active = state.pending
            state.pending = null
            state.isClosing = false
        },
    },
})

export const { openModal, closeModal, modalExited } = modalSlice.actions
export const modalReducer = modalSlice.reducer
