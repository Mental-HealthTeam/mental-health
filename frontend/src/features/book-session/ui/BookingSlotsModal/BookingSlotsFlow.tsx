import { useEffect, useRef, useState } from 'react'
import type { ComponentType } from 'react'
import { useTranslation } from 'react-i18next'

import type { BookingSlotsModalProps } from '@/features/book-session/model/bookingSlots.types.ts'
import { ModalLoadingFallback } from '@/shared/ui/Modal'

let bookingSlotsPromise: Promise<ComponentType<BookingSlotsModalProps>> | undefined

const loadBookingSlotsModal = () => {
    bookingSlotsPromise ??= import('./BookingSlotsModal')
        .then((module) => module.BookingSlotsModal)
        .catch((error: unknown) => {
            bookingSlotsPromise = undefined
            throw error
        })

    return bookingSlotsPromise
}

export const BookingSlotsFlow = (props: BookingSlotsModalProps) => {
    const { t } = useTranslation('specialistProfile')

    const [Component, setComponent] = useState<ComponentType<BookingSlotsModalProps> | null>(null)

    const [isLoaderHidden, setIsLoaderHidden] = useState(false)
    const [loadError, setLoadError] = useState<unknown>(null)

    useEffect(() => {
        let cancelled = false

        void loadBookingSlotsModal().then(
            (LoadedComponent) => {
                if (!cancelled) {
                    setComponent(() => LoadedComponent)
                }
            },
            (error: unknown) => {
                if (!cancelled) {
                    setLoadError(error)
                }
            },
        )

        return () => {
            cancelled = true
        }
    }, [])

    if (loadError) {
        throw loadError
    }
    const closedByUser = useRef(false)

    if (!isLoaderHidden || !Component) {
        return (
            <ModalLoadingFallback
                open={props.open && !Component}
                loadingLabel={t('bookingModal.loading')}
                closeLabel={t('bookingModal.close')}
                onClose={() => {
                    closedByUser.current = true
                    props.onClose()
                }}
                onExited={() => {
                    if (closedByUser.current || !props.open) {
                        props.onExited?.()
                        return
                    }

                    setIsLoaderHidden(true)
                }}
            />
        )
    }

    return <Component {...props} />
}
