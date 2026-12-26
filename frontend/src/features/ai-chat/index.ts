export {
    default as aiChatReducer,
    addInitialText,
    closeAiChat,
    GREETING_ID,
    openAiChat,
    searchPsychologists,
    sendUserMessage,
} from './model/aiChatSlice'

export type { MessageAuthor } from './model/aiChatSlice'
export { useAiChatDispatch, useAiChatSelector } from './model/redux'
