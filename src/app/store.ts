
import { configureStore, combineReducers } from '@reduxjs/toolkit'
import { persistReducer, persistStore } from 'redux-persist'

import { productsApi } from '../features/products/productsApi'
import createdProductsReducer from '../features/products/productsSlice'
import favoritesReducer from '../features/favorites/favoritesSlice'
import { authApi } from '../features/auth/authApi'
import authReducer from '../features/auth/authSlice'

const storage = {
  getItem: (key: string) => {
    return Promise.resolve(localStorage.getItem(key))
  },

  setItem: (key: string, value: string) => {
    localStorage.setItem(key, value)
    return Promise.resolve(value)
  },

  removeItem: (key: string) => {
    localStorage.removeItem(key)
    return Promise.resolve()
  },
}

const rootReducer = combineReducers({
  [productsApi.reducerPath]: productsApi.reducer,
  [authApi.reducerPath]: authApi.reducer,
  favorites: favoritesReducer,
  auth: authReducer,
  createdProducts: createdProductsReducer,
})

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['favorites', 'auth', 'createdProducts'],
}

const persistedReducer = persistReducer(persistConfig, rootReducer)

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).concat(productsApi.middleware, authApi.middleware),
})

export const persistor = persistStore(store)

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
