import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { Product } from './productsApi'

interface ProductsState {
  items: Product[]
}

const initialState: ProductsState = {
  items: [],
}

const productsSlice = createSlice({
  name: 'createdProducts',
  initialState,
  reducers: {
    addCreatedProduct: (state, action: PayloadAction<Product>) => {
      state.items = [
        action.payload,
        ...state.items.filter((item) => item.id !== action.payload.id),
      ]
    },
  },
})

export const { addCreatedProduct } = productsSlice.actions

export default productsSlice.reducer
