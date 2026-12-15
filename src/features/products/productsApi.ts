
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

interface ProductsQuery {
  limit: number
  skip: number
  q?: string
  category?: string
}

interface ProductCategory {
  slug: string
  name: string
  url: string
}

export interface CreateProductRequest {
  title: string
  description: string
  price: number
  category: string
  brand: string
  thumbnail: string
}

export interface CreateProductResponse {
  id: number
  title: string
  description?: string
  price?: number
  category?: string
  brand?: string
  thumbnail?: string
  rating?: number
  stock?: number
  images?: string[]
}

export const productsApi = createApi({
  reducerPath: 'productsApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://dummyjson.com' }),
  endpoints: (builder) => ({
    getProducts: builder.query<ProductsResponse, ProductsQuery>({
      query: ({ limit, skip, q, category }) => {
        if (category) {
          return `/products/category/${encodeURIComponent(category)}?limit=${limit}&skip=${skip}`
        }

        if (q) {
          return `/products/search?q=${encodeURIComponent(q)}&limit=${limit}&skip=${skip}`
        }

        return `/products?limit=${limit}&skip=${skip}`
      },
    }),

    getProduct: builder.query<Product, number>({
      query: (id) => `/products/${id}`,
    }),

    getCategories: builder.query<ProductCategory[], void>({
      query: () => '/products/categories',
    }),

    addProduct: builder.mutation<CreateProductResponse, CreateProductRequest>({
      query: (body) => ({
        url: '/products/add',
        method: 'POST',
        body,
      }),
    }),
  }),
})

export const {
  useGetProductsQuery,
  useGetProductQuery,
  useGetCategoriesQuery,
  useAddProductMutation,
} = productsApi
