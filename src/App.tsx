
import { Routes, Route } from 'react-router-dom'
import { useGetProductsQuery } from './features/products/productsApi'
import ProductPage from './pages/ProductPage'
import NotFoundPage from './pages/NotFoundPage'
import './App.css'

function HomePage() {
  const { data, isLoading, isError } = useGetProductsQuery()

  if (isLoading) return <h2>Загрузка товаров...</h2>
  if (isError) return <h2>Ошибка загрузки</h2>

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
            <a href={`/products/${product.id}`}>Подробнее</a>
          </div>
        ))}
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
