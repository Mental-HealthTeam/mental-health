export type LegalDocumentKey = 'privacy' | 'cookiePolicy' | 'userAgreement'

export type ModalPayloadMap = {
    legalDocument: {
        documentKey: LegalDocumentKey
    }
    bookingSlots: BookingSlotsModalPayload & {
        locationKey: string
    }
    cancelSession: CancelSessionModalPayload
    sessionDetails: SessionDetailsModalPayload
    resumeBooking: ResumeBookingModalPayload
}

export type ModalType = keyof ModalPayloadMap

export type ModalPayload = {
    [K in ModalType]: {
        type: K
        props: ModalPayloadMap[K]
    }
}[ModalType]

export type ActiveModal = ModalPayload & {
    id: string
}

export type CancelSessionModalPayload = {
    bookingId: string
    selectedTime: string
}
export type SessionDetailsModalPayload = CancelSessionModalPayload & {
    filter: 'all' | 'scheduled' | 'completed' | 'saved'
    name: string
    avatarUrl: string | null
    isVerified: boolean
}

export type BookingSlotsModalPayload = {
    specialist: {
        psychologist_id: string
        full_name?: string
        avatar_url?: string | null
        session_minutes?: number
        price_per_hour: string
    }
    slots: { time: string }[]
    timeZone?: string
    initialSelectedTime?: string
    aiSessionId?: string
    selectionSource?: 'ai' | 'manual'
}
export type ResumeBookingModalPayload = {
    bookingIds: string[]
    locationKey: string
}
