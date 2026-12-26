import { AnimatePresence, motion } from 'motion/react'
import { createPortal } from 'react-dom'
import { ChatHeader } from './ChatHeader.tsx'
import { useAiChatDispatch, useAiChatSelector } from '@/features/ai-chat'
import { closeAiChat, sendUserMessage } from '@/features/ai-chat'
import { useCallback, useEffect } from 'react'
import { MessageList, type SpecialistCardComponent } from './MessageList.tsx'
import './AiChat.scss'
import { ChatInput } from './ChatInput.tsx'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'

type Props = {
    SpecialistCard: SpecialistCardComponent
}

export const AiChat = ({ SpecialistCard }: Props) => {
    const { t } = useTranslation('aiChat')
    const dispatch = useAiChatDispatch()
    const { isOpen, status, initialText } = useAiChatSelector((state) => state.aiChat)
    const location = useLocation()

    const handleClose = useCallback(() => {
        dispatch(closeAiChat())
    }, [dispatch])

    const handleSend = (text: string) => {
        dispatch(sendUserMessage({ text }))
    }

    useEffect(() => {
        dispatch(closeAiChat())
    }, [location.pathname, dispatch])

    useEffect(() => {
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                handleClose()
            }
        }

        window.addEventListener('keydown', handleEscape)

        return () => {
            window.removeEventListener('keydown', handleEscape)
        }
    }, [handleClose])

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className="ai-chat"
                    role="dialog"
                    aria-label={t('window.ariaLabel')}
                    tabIndex={-1}
                    initial={{ opacity: 0, x: 90, scale: 0.86 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 90, scale: 0.86 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                >
                    <div className="ai-chat__content">
                        <ChatHeader onClose={handleClose} />

                        <MessageList
                            className="ai-chat__message-list"
                            SpecialistCard={SpecialistCard}
                        />

                        <ChatInput
                            onSend={handleSend}
                            disabled={status === 'streaming' || status === 'waiting'}
                            initialValue={initialText}
                        />
                    </div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body,
    )
}
