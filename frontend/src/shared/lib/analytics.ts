export type SelectionSource = 'ai' | 'manual'

type PsychologistEvent = {
    psychologist_id: string
    selection_source: SelectionSource
}

type SlotEvent = PsychologistEvent & {
    slot_datetime_iso: string
}

type AnalyticsEvent =
    | ({ event: 'psychologist_card_viewed' } & PsychologistEvent)
    | ({ event: 'mock_slot_selected' } & SlotEvent)
    | ({ event: 'checkout_initiated'; price: number } & SlotEvent)
    | { event: 'client_cabinet_viewed' }
    | { event: 'client_session_link_clicked' }
    | { event: 'client_profile_settings_opened' }
    | { event: 'client_profile_saved' }
    | { event: 'client_avatar_changed'; action: 'upload' | 'remove' }
    | {
          event: 'client_profile_validation_failed'
          field: 'name' | 'email' | 'telegram'
          error_code: string
      }

declare global {
    interface Window {
        dataLayer?: unknown[]
    }
}

export const trackEvent = (event: AnalyticsEvent) => {
    const dataLayer = (window.dataLayer ??= [])
    dataLayer.push(event)
}
