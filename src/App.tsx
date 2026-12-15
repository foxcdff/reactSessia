
import { useEffect, useState } from 'react'
import { Link, Routes, Route, useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'

import {
  useGetProductsQuery,
  useGetCategoriesQuery,
} from './features/products/productsApi'

import type { RootState, AppDispatch } from './app/store'
import {
  addFavorite,
  removeFavorite,
} from './features/favorites/favoritesSlice'

import ProductPage from './pages/ProductPage'
import NotFoundPage from './pages/NotFoundPage'
import FavoritesPage from './pages/FavoritesPage'
import './App.css'

function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const dispatch = useDispatch<AppDispatch>()
  const favorites = useSelector(
    (state: RootState) => state.favorites.items
  )

  const page = Math.max(1, Number(searchParams.get('page')) || 1)
  const query = searchParams.get('q') || ''
  const category = searchParams.get('category') || ''

  const [searchValue, setSearchValue] = useState(query)

  const limit = 12
  const skip = (page - 1) * limit

  const { data: categories } = useGetCategoriesQuery()

  const { data, isLoading, isError } = useGetProductsQuery({
    limit: category ? 0 : limit,
    skip: category ? 0 : skip,
    q: category ? undefined : query,
    category,
  })

  const filteredProducts = data?.products.filter((product) =>
    product.title.toLowerCase().includes(query.toLowerCase()) ||
    product.category.toLowerCase().includes(query.toLowerCase())
  ) || []

  const displayedProducts = category
    ? filteredProducts.slice(skip, skip + limit)
    : data?.products || []

  const totalPages = Math.ceil(
    (category ? filteredProducts.length : data?.total || 0) / limit
  )

  useEffect(() => {
    setSearchValue(query)
  }, [query])

  useEffect(() => {
    const timeout = setTimeout(() => {
      const value = searchValue.trim()

      if (value !== query) {
        const params = new URLSearchParams(searchParams)

        if (value) {
          params.set('q', value)
        } else {
          params.delete('q')
        }

        params.set('page', '1')
        setSearchParams(params)
      }
    }, 400)

    return () => clearTimeout(timeout)
  }, [searchValue, query, searchParams, setSearchParams])

  const changeFilter = (value: string) => {
    const params = new URLSearchParams(searchParams)

    if (value) {
      params.set('category', value)
    } else {
      params.delete('category')
    }

    params.set('page', '1')
    setSearchParams(params)
  }

  const changePage = (newPage: number) => {
    const params = new URLSearchParams(searchParams)
    params.set('page', String(newPage))
    setSearchParams(params)
  }

  const toggleFavorite = (product: typeof displayedProducts[number]) => {
    const isFavorite = favorites.some(
      (item) => item.id === product.id
    )

    if (isFavorite) {
      dispatch(removeFavorite(product.id))
    } else {
      dispatch(addFavorite(product))
    }
  }

  if (isLoading) return <h2>Загрузка товаров...</h2>
  if (isError) return <h2>Ошибка загрузки</h2>

  return (
    <div className="container">
      <h1>Магазин</h1>

      <Link to="/favorites">
        Избранное ({favorites.length})
      </Link>

      <input
        type="text"
        placeholder="Поиск товаров..."
        value={searchValue}
        onChange={(e) => setSearchValue(e.target.value)}
      />

      <select
        value={category}
        onChange={(e) => changeFilter(e.target.value)}
      >
        <option value="">Все категории</option>

        {categories?.map((item) => (
          <option key={item.slug} value={item.slug}>
            {item.name}
          </option>
        ))}
      </select>

      <div className="products">
        {displayedProducts.map((product) => {
          const isFavorite = favorites.some(
            (item) => item.id === product.id
          )

          return (
            <div className="product" key={product.id}>
              <img src={product.thumbnail} alt={product.title} />

              <h3>{product.title}</h3>
              <p>{product.price}$</p>
              <p>{product.category}</p>

              <button onClick={() => toggleFavorite(product)}>
                {isFavorite ? 'Убрать из избранного' : 'В избранное'}
              </button>

              <Link to={`/products/${product.id}`}>
                Подробнее
              </Link>
            </div>
          )
        })}
      </div>

      {displayedProducts.length === 0 && (
        <h2>Ничего не найдено</h2>
      )}

      {totalPages > 0 && (
        <div className="pagination">
          <button
            disabled={page === 1}
            onClick={() => changePage(page - 1)}
          >
            Назад
          </button>

          <span>
            Страница {page} из {totalPages}
          </span>

          <button
            disabled={page >= totalPages}
            onClick={() => changePage(page + 1)}
          >
            Далее
          </button>
        </div>
      )}
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/products/:id" element={<ProductPage />} />
      <Route path="/favorites" element={<FavoritesPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
