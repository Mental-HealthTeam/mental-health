import type { Message, MessageAuthor, MessageKind } from './aiChatSlice.ts'
import type { Psychologist } from '../../../entities/specialist/modal/psychologist.ts'

export const createMessage = (
    message: string,
    fromWho: MessageAuthor,
    kind?: MessageKind,
    psychologists?: Psychologist[],
): Message => ({
    id: crypto.randomUUID(),
    message,
    fromWho,
    createdAt: Date.now(),
    kind,
    psychologists,
})
