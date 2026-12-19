import { skipToken } from '@reduxjs/toolkit/query'
import { useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import { useGetPsychologistByIdQuery } from '@/entities/specialist'

import type { OpenBookingModalOptions } from './booking-modal-context.ts'
import { consumeBookingResume, selectBooking } from './bookingSlice.ts'

export type BookingModalRequest = Omit<OpenBookingModalOptions, 'onContinue'> & {
    initialSelectedTime?: string
    aiSessionId?: string
}

type Props = {
    enabled: boolean
    language: 'uk' | 'en'
    onResume: (options: BookingModalRequest) => void
}

export const useDraftBookingResume = ({ enabled, language, onResume }: Props) => {
    const dispatch = useDispatch()
    const handledResume = useRef(false)
    const { draft, bookingId, resumeAfterLogin } = useSelector(selectBooking)

    const shouldLoad = enabled && Boolean(draft) && !bookingId

    const {
        currentData: specialist,
        isFetching,
        error,
    } = useGetPsychologistByIdQuery(
        shouldLoad && draft ? { id: draft.psychologist_id, lang: language } : skipToken,
        { refetchOnMountOrArgChange: true },
    )

    useEffect(() => {
        if (!resumeAfterLogin) {
            handledResume.current = false
            return
        }

        if (
            handledResume.current ||
            !shouldLoad ||
            isFetching ||
            error ||
            !specialist ||
            !draft ||
            specialist.psychologist_id !== draft.psychologist_id
        ) {
            return
        }

        handledResume.current = true

        onResume({
            specialist,
            slots: specialist.mock_slots ?? [],
            initialSelectedTime: draft.selected_time,
            aiSessionId: draft.ai_session_id,
        })

        dispatch(consumeBookingResume())
    }, [resumeAfterLogin, shouldLoad, isFetching, error, specialist, draft, onResume, dispatch])
}
