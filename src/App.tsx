import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import {
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'

import {
  useGetCategoriesQuery,
  useGetProductsQuery,
} from './features/products/productsApi'
import { authApi, useGetMeQuery } from './features/auth/authApi'
import { logout, setUser } from './features/auth/authSlice'

import type { AppDispatch, RootState } from './app/store'
import {
  addFavorite,
  removeFavorite,
} from './features/favorites/favoritesSlice'

import ProductPage from './pages/ProductPage'
import NotFoundPage from './pages/NotFoundPage'
import FavoritesPage from './pages/FavoritesPage'
import LoginPage from './pages/LoginPage'
import CreateProductPage from './pages/CreateProductPage'
import './App.css'

function Header() {
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()

  const favorites = useSelector((state: RootState) => state.favorites.items)
  const { accessToken, user } = useSelector((state: RootState) => state.auth)

  const { data: meData, isError: isMeError, error: meError } = useGetMeQuery(
    undefined,
    {
      skip: !accessToken,
    }
  )

  useEffect(() => {
    if (meData) {
      dispatch(setUser(meData))
    }
  }, [meData, dispatch])

  useEffect(() => {
    if (
      isMeError &&
      typeof meError === 'object' &&
      meError !== null &&
      'status' in meError &&
      meError.status === 401
    ) {
      dispatch(logout())
      dispatch(authApi.util.resetApiState())
    }
  }, [isMeError, meError, dispatch])

  const currentUser = meData || user

  const handleLogout = () => {
    dispatch(logout())
    dispatch(authApi.util.resetApiState())
    navigate('/')
  }

  return (
    <header className="header">
      <div className="header-inner">
        <nav className="header-nav">
          <Link to="/" className="header-brand">
            Магазин
          </Link>
          <Link to="/favorites">Избранное ({favorites.length})</Link>
          <Link to="/products/new">Добавить товар</Link>
        </nav>

        <div className="header-auth">
          {accessToken ? (
            <>
              <div className="user-info">
                {currentUser?.image && (
                  <img
                    className="user-avatar"
                    src={currentUser.image}
                    alt={currentUser.username}
                  />
                )}
                <span>
                  {currentUser
                    ? `${currentUser.firstName} ${currentUser.lastName}`
                    : 'Профиль'}
                </span>
              </div>
              <button
                type="button"
                className="logout-button"
                onClick={handleLogout}
              >
                Выйти
              </button>
            </>
          ) : (
            <Link to="/login" className="login-link">
              Войти
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const accessToken = useSelector((state: RootState) => state.auth.accessToken)
  const location = useLocation()

  if (!accessToken) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <>{children}</>
}

function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const dispatch = useDispatch<AppDispatch>()
  const favorites = useSelector(
    (state: RootState) => state.favorites.items
  )
  const createdProducts = useSelector(
    (state: RootState) => state.createdProducts.items
  )

  const page = Math.max(1, Number(searchParams.get('page')) || 1)
  const query = searchParams.get('q') || ''
  const category = searchParams.get('category') || ''

  const [searchValue, setSearchValue] = useState(query)

  const limit = 12
  const skip = (page - 1) * limit

  const matchingCreatedProducts = createdProducts.filter((product) => {
    const matchesCategory =
      !category || product.category.toLowerCase() === category.toLowerCase()
    const normalizedQuery = query.toLowerCase()
    const matchesQuery =
      !query ||
      product.title.toLowerCase().includes(normalizedQuery) ||
      product.category.toLowerCase().includes(normalizedQuery) ||
      product.description.toLowerCase().includes(normalizedQuery)

    return matchesCategory && matchesQuery
  })

  const createdOnPage = category
    ? []
    : matchingCreatedProducts.slice(skip, skip + limit)
  const apiLimit = category
    ? 0
    : page === 1 && createdOnPage.length < limit
      ? limit
      : limit - createdOnPage.length
  const apiSkip = category
    ? 0
    : Math.max(0, skip - matchingCreatedProducts.length)

  const { data: categories } = useGetCategoriesQuery()

  const { data, isLoading, isError } = useGetProductsQuery(
    {
      limit: apiLimit,
      skip: apiSkip,
      q: category ? undefined : query,
      category,
    },
    {
      skip: !category && apiLimit === 0,
    }
  )

  const filteredProducts =
    data?.products.filter(
      (product) =>
        product.title.toLowerCase().includes(query.toLowerCase()) ||
        product.category.toLowerCase().includes(query.toLowerCase())
    ) || []

  const allCategoryProducts = [
    ...matchingCreatedProducts,
    ...filteredProducts,
  ]

  const displayedProducts = category
    ? allCategoryProducts.slice(skip, skip + limit)
    : [...createdOnPage, ...(data?.products || [])].slice(0, limit)

  const totalItems = category
    ? allCategoryProducts.length
    : matchingCreatedProducts.length + (data?.total || 0)

  const totalPages = Math.ceil(totalItems / limit)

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

  const toggleFavorite = (product: (typeof displayedProducts)[number]) => {
    const isFavorite = favorites.some((item) => item.id === product.id)

    if (isFavorite) {
      dispatch(removeFavorite(product.id))
    } else {
      dispatch(addFavorite(product))
    }
  }

  if (isLoading) {
    return (
      <div className="container">
        <h2>Загрузка товаров...</h2>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="container">
        <h2>Ошибка загрузки</h2>
      </div>
    )
  }

  return (
    <div className="container">
      <h1>Каталог товаров</h1>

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
          const isFavorite = favorites.some((item) => item.id === product.id)

          return (
            <div className="product" key={product.id}>
              <img src={product.thumbnail} alt={product.title} />

              <h3>{product.title}</h3>
              <p>{product.price}$</p>
              <p>{product.category}</p>

              <button onClick={() => toggleFavorite(product)}>
                {isFavorite ? 'Убрать из избранного' : 'В избранное'}
              </button>

              <Link to={`/products/${product.id}`}>Подробнее</Link>
            </div>
          )
        })}
      </div>

      {displayedProducts.length === 0 && <h2>Ничего не найдено</h2>}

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
    <>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/products/new"
          element={
            <ProtectedRoute>
              <CreateProductPage />
            </ProtectedRoute>
          }
        />
        <Route path="/products/:id" element={<ProductPage />} />
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}

export default App
