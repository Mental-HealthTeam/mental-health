import { configureStore } from '@reduxjs/toolkit'
import { setupListeners } from '@reduxjs/toolkit/query'

import { specialistProfileReducer } from '@/entities/specialist'
import { aiChatReducer } from '@/features/ai-chat'
import { bookingReducer } from '@/features/book-session'
import { baseApi, authReducer } from '@/shared/api'

export const store = configureStore({
    reducer: {
        aiChat: aiChatReducer,
        auth: authReducer,
        booking: bookingReducer,
        specialistProfile: specialistProfileReducer,
        [baseApi.reducerPath]: baseApi.reducer,
    },

    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
})

setupListeners(store.dispatch)

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
