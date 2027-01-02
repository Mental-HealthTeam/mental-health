import { describe, expect, it } from 'vitest'

import { modalReducer, openModal, closeModal, modalExited } from './modalSlice'

const createModal = () =>
    openModal({
        type: 'legalDocument',
        props: { documentKey: 'privacy' },
    })

describe('modalSlice', () => {
    it('opens a modal', () => {
        const action = createModal()
        const state = modalReducer(undefined, action)

        expect(state.active).toEqual(action.payload)
        expect(state.pending).toBeNull()
        expect(state.isClosing).toBe(false)
    })

    it('starts closing an active modal', () => {
        const action = createModal()
        const state = modalReducer(undefined, action)

        const next = modalReducer(state, closeModal(action.payload.id))

        expect(next.isClosing).toBe(true)
        expect(next.active).toEqual(action.payload)
    })

    it('clears the modal after exit', () => {
        const action = createModal()
        let state = modalReducer(undefined, action)

        state = modalReducer(state, closeModal(action.payload.id))
        state = modalReducer(state, modalExited(action.payload.id))

        expect(state).toEqual({
            active: null,
            pending: null,
            isClosing: false,
        })
    })

    it('replaces a modal after its exit', () => {
        const first = createModal()
        const second = createModal()

        let state = modalReducer(undefined, first)

        state = modalReducer(state, second)

        expect(state.active).toEqual(first.payload)
        expect(state.pending).toEqual(second.payload)
        expect(state.isClosing).toBe(true)

        state = modalReducer(state, modalExited(first.payload.id))

        expect(state.active).toEqual(second.payload)
        expect(state.pending).toBeNull()
        expect(state.isClosing).toBe(false)
    })

    it('ignores actions with an incorrect modal id', () => {
        const state = modalReducer(undefined, createModal())

        expect(modalReducer(state, closeModal('invalid'))).toEqual(state)
        expect(modalReducer(state, modalExited('invalid'))).toEqual(state)
    })
})
