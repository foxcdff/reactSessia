
import { Link, Routes, Route, useSearchParams } from 'react-router-dom'
import { useGetProductsQuery } from './features/products/productsApi'
import ProductPage from './pages/ProductPage'
import NotFoundPage from './pages/NotFoundPage'
import './App.css'

function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const page = Math.max(1, Number(searchParams.get('page')) || 1)
  const limit = 12
  const skip = (page - 1) * limit

  const { data, isLoading, isError } = useGetProductsQuery({ limit, skip })

  if (isLoading) return <h2>Загрузка товаров...</h2>
  if (isError) return <h2>Ошибка загрузки</h2>

  const totalPages = Math.ceil((data?.total || 0) / limit)

  const changePage = (newPage: number) => {
    setSearchParams({ page: String(newPage) })
  }

  return (
    <div className="container">
      <h1>Магазин</h1>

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

      <div className="pagination">
        <button
          disabled={page === 1}
          onClick={() => changePage(page - 1)}
        >
          Назад
        </button>

        <span>Страница {page} из {totalPages}</span>

        <button
          disabled={page >= totalPages}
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
