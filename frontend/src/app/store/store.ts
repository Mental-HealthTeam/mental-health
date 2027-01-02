import { configureStore } from '@reduxjs/toolkit'
import { setupListeners } from '@reduxjs/toolkit/query'

import { specialistProfileReducer } from '@/entities/specialist'
import { aiChatReducer } from '@/features/ai-chat'
import { psychologistsApi } from '@/entities/specialist'
import { reviewsApi } from '@/entities/review'
import { bookingReducer, bookingsApi } from '@/features/book-session'
import { authApi, authReducer } from '@/shared/api'
import { modalReducer } from '@/shared/model'

export const store = configureStore({
    reducer: {
        modal: modalReducer,
        aiChat: aiChatReducer,
        auth: authReducer,
        booking: bookingReducer,
        specialistProfile: specialistProfileReducer,
        [psychologistsApi.reducerPath]: psychologistsApi.reducer,
        [authApi.reducerPath]: authApi.reducer,
        [bookingsApi.reducerPath]: bookingsApi.reducer,
        [reviewsApi.reducerPath]: reviewsApi.reducer,
    },

    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(
            psychologistsApi.middleware,
            bookingsApi.middleware,
            authApi.middleware,
            reviewsApi.middleware,
        ),
})

setupListeners(store.dispatch)

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
