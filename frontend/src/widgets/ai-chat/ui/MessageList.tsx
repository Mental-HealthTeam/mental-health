import classNames from 'classnames'
import { useEffect, useRef, type ComponentType } from 'react'
import { useTranslation } from 'react-i18next'

import { useGetPsychologistByIdQuery, type Psychologist } from '@/entities/specialist'
import {
    GREETING_ID,
    searchPsychologists,
    sendUserMessage,
    useAiChatDispatch,
    useAiChatSelector,
} from '@/features/ai-chat'
import { formatChatDate } from '@/shared/lib/date.ts'
import { Button } from '@/shared/ui/Button'
import { PrimaryButton } from '@/shared/ui/Buttons'
import { ArrowIcon, SparkIcon } from '@/shared/ui/Icons'

import { ChatMessage } from './ChatMessage.tsx'
import { TypingIndicator } from './TypingIndicator.tsx'

import './MessageList.scss'

export type SpecialistCardComponent = ComponentType<
    Omit<Psychologist, 'methods'> & {
        variant: 'compact'
        selectionSource: 'ai'
    }
>

type Props = {
    className?: string
    SpecialistCard: SpecialistCardComponent
}

type RecommendedSpecialistCardProps = {
    specialist: Psychologist
    lang: 'uk' | 'en'
    SpecialistCard: SpecialistCardComponent
}

const RecommendedSpecialistCard = ({
    specialist,
    lang,
    SpecialistCard,
}: RecommendedSpecialistCardProps) => {
    const { currentData: profile } = useGetPsychologistByIdQuery({
        id: specialist.psychologist_id,
        lang,
    })

    return (
        <SpecialistCard
            {...specialist}
            full_name={profile?.full_name ?? specialist.full_name}
            variant="compact"
            selectionSource="ai"
        />
    )
}

export const MessageList = ({ className, SpecialistCard }: Props) => {
    const { t, i18n } = useTranslation(['aiChat', 'errors'])
    const lang: 'uk' | 'en' = i18n.resolvedLanguage?.startsWith('en') ? 'en' : 'uk'

    const messages = useAiChatSelector((state) => state.aiChat.messages)
    const status = useAiChatSelector((state) => state.aiChat.status)
    const error = useAiChatSelector((state) => state.aiChat.error)
    const errorSource = useAiChatSelector((state) => state.aiChat.errorSource)
    const lastUserText = useAiChatSelector((state) => state.aiChat.lastUserText)
    const readyForSearch = useAiChatSelector((state) => state.aiChat.matchData?.ready_for_search)

    const dispatch = useAiChatDispatch()
    const endRef = useRef<HTMLDivElement>(null)

    const firstCreatedAt = messages[0].createdAt
    const isAnswering = status === 'waiting' || status === 'streaming'

    const lastMessage = messages[messages.length - 1]
    const showSearchButton =
        Boolean(readyForSearch) &&
        !isAnswering &&
        lastMessage?.fromWho === 'bot' &&
        lastMessage.kind !== 'psychologists'

    const errorText =
        error && errorSource
            ? t(`errors:${errorSource}.${error}`, {
                  defaultValue: t(`errors:${errorSource}.unknown`),
              })
            : null

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages.length, isAnswering, error])

    const handleRetry = () => {
        if (errorSource === 'search') {
            dispatch(searchPsychologists({ lang }))
        } else if (lastUserText) {
            dispatch(sendUserMessage({ text: lastUserText, retry: true }))
        }
    }

    return (
        <div className={classNames('message-list', className)}>
            <time className="message-list__date" dateTime={new Date(firstCreatedAt).toISOString()}>
                {formatChatDate(firstCreatedAt, i18n.language)}
            </time>

            <div className="message-list__messages">
                {messages.map((item) =>
                    item.kind === 'psychologists' ? (
                        <div className="message-list__specialists" key={item.id}>
                            {item.psychologists?.map((specialist) => (
                                <RecommendedSpecialistCard
                                    key={specialist.psychologist_id}
                                    specialist={specialist}
                                    lang={lang}
                                    SpecialistCard={SpecialistCard}
                                />
                            ))}
                        </div>
                    ) : (
                        <ChatMessage
                            key={item.id}
                            message={item.id === GREETING_ID ? t('greeting') : item.message}
                            fromWho={item.fromWho}
                            className="message-list__message"
                        />
                    ),
                )}
            </div>

            {showSearchButton && (
                <PrimaryButton
                    className="message-list__button-search-psy"
                    startIcon={<SparkIcon />}
                    endIcon={
                        <span className="message-list__search-arrow">
                            <ArrowIcon width={14} height={14} />
                        </span>
                    }
                    aria-label={t('messageList.searchPsychologist')}
                    disabled={isAnswering}
                    onClick={() => dispatch(searchPsychologists({ lang }))}
                >
                    <span className="message-list__search-label">
                        {t('messageList.searchPsychologist')}
                    </span>
                </PrimaryButton>
            )}

            {isAnswering && <TypingIndicator />}

            {errorText && (
                <div className="message-list__error" role="alert">
                    <span className="message-list__error-text">{errorText}</span>
                    <Button
                        className="message-list__button-try-again"
                        size="small"
                        variant="secondary"
                        ariaLabel={t('messageList.retry')}
                        onClick={handleRetry}
                    >
                        {t('messageList.retry')}
                    </Button>
                </div>
            )}

            <div ref={endRef} />
        </div>
    )
}
