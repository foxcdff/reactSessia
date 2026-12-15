
import { useEffect, useState } from 'react'
import { Link, Routes, Route, useSearchParams } from 'react-router-dom'
import { useGetProductsQuery } from './features/products/productsApi'
import ProductPage from './pages/ProductPage'
import NotFoundPage from './pages/NotFoundPage'
import './App.css'

function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const page = Math.max(1, Number(searchParams.get('page')) || 1)
  const query = searchParams.get('q') || ''

  const [searchValue, setSearchValue] = useState(query)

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

  const limit = 12
  const skip = (page - 1) * limit

  const { data, isLoading, isError } = useGetProductsQuery({
    limit,
    skip,
    q: query,
  })

  if (isLoading) return <h2>Загрузка товаров...</h2>
  if (isError) return <h2>Ошибка загрузки</h2>

  const totalPages = Math.ceil((data?.total || 0) / limit)

  const changePage = (newPage: number) => {
    const params = new URLSearchParams(searchParams)
    params.set('page', String(newPage))
    setSearchParams(params)
  }

  return (
    <div className="container">
      <h1>Магазин</h1>

      <input
        type="text"
        placeholder="Поиск товаров..."
        value={searchValue}
        onChange={(e) => setSearchValue(e.target.value)}
      />

      <div className="products">
        {data?.products.map((product) => (
          <div className="product" key={product.id}>
            <img src={product.thumbnail} alt={product.title} />
            <h3>{product.title}</h3>
            <p>{product.price}$</p>
            <p>{product.category}</p>
            <Link to={`/products/${product.id}`}>Подробнее</Link>
          </div>
        ))}
      </div>

      {data?.products.length === 0 && <h2>Ничего не найдено</h2>}

      <div className="pagination">
        <button
          disabled={page === 1}
          onClick={() => changePage(page - 1)}
        >
          Назад
        </button>

        <span>Страница {page} из {totalPages}</span>

        <button
          disabled={page >= totalPages || totalPages === 0}
          onClick={() => changePage(page + 1)}
        >
          Далее
        </button>
      </div>
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/products/:id" element={<ProductPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
