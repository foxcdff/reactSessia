
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

export interface Product {
  id: number
  title: string
  description: string
  price: number
  rating: number
  category: string
  thumbnail: string
  brand: string
  stock: number
  images: string[]
}

interface ProductsResponse {
  products: Product[]
  total: number
  skip: number
  limit: number
}

export const productsApi = createApi({
  reducerPath: 'productsApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://dummyjson.com' }),
  endpoints: (builder) => ({

    getProducts: builder.query<ProductsResponse, { limit: number; skip: number; q?: string }>({
      query: ({ limit, skip, q }) =>
        q
          ? `/products/search?q=${encodeURIComponent(q)}&limit=${limit}&skip=${skip}`
          : `/products?limit=${limit}&skip=${skip}`,
    }),


    getProduct: builder.query<Product, number>({
      query: (id) => `/products/${id}`,
    }),
  }),
})

export const { useGetProductsQuery, useGetProductQuery } = productsApi
