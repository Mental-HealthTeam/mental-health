import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit'
import { useDispatch, useSelector } from 'react-redux'
import type aiChatReducer from './aiChatSlice'

type AiChatStoreState = { aiChat: ReturnType<typeof aiChatReducer> }

export const useAiChatDispatch =
    useDispatch.withTypes<ThunkDispatch<AiChatStoreState, unknown, UnknownAction>>()

export const useAiChatSelector = useSelector.withTypes<AiChatStoreState>()
