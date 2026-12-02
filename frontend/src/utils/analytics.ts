export type SelectionSource = 'ai' | 'manual'

type PsychologistEvent = {
    psychologist_id: string
    selection_source: 'ai' | 'manual'
}

type SlotEvent = PsychologistEvent & {
    slot_datetime_iso: string
}

type AnalyticsEvent =
    | ({ event: 'psychologist_card_viewed' } & PsychologistEvent)
    | ({ event: 'mock_slot_selected' } & SlotEvent)
    | ({ event: 'checkout_initiated'; price: number } & SlotEvent)

declare global {
    interface Window {
        dataLayer?: unknown[]
    }
}

export const trackEvent = (event: AnalyticsEvent) => {
    ;(window.dataLayer ??= []).push(event)
}
