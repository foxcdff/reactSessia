import { Link, useLocation, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'

import type { AppDispatch, RootState } from '../app/store'
import { useGetProductQuery } from '../features/products/productsApi'
import {
  addFavorite,
  removeFavorite,
} from '../features/favorites/favoritesSlice'

interface ProductLocationState {
  createdMessage?: string
}

function ProductPage() {
  const { id } = useParams()
  const location = useLocation()
  const dispatch = useDispatch<AppDispatch>()

  const productId = Number(id)

  const localProduct = useSelector((state: RootState) =>
    state.createdProducts.items.find((item) => item.id === productId)
  )
  const favorites = useSelector((state: RootState) => state.favorites.items)

  const { data, isLoading, isError } = useGetProductQuery(productId, {
    skip: !id || isNaN(productId) || Boolean(localProduct),
  })

  const product = localProduct || data
  const locationState = location.state as ProductLocationState | null
  const createdMessage = locationState?.createdMessage

  if (isLoading && !product) {
    return (
      <div className="container">
        <h2>Загрузка...</h2>
      </div>
    )
  }

  if ((isError && !localProduct) || !product) {
    return (
      <div className="container">
        <Link to="/">← Назад к списку</Link>
        <h2>Товар не найден</h2>
      </div>
    )
  }

  const isFavorite = favorites.some((item) => item.id === product.id)

  const toggleFavorite = () => {
    if (isFavorite) {
      dispatch(removeFavorite(product.id))
    } else {
      dispatch(addFavorite(product))
    }
  }

  return (
    <div className="container product-details">
      <Link to="/">← Назад к списку</Link>

      {createdMessage && <div className="success-banner">{createdMessage}</div>}

      <h1>{product.title}</h1>
      <img src={product.thumbnail} alt={product.title} width="250" />
      <p>{product.description}</p>
      <p>Цена: {product.price}$</p>
      <p>Бренд: {product.brand}</p>
      <p>Категория: {product.category}</p>
      <p>Рейтинг: {product.rating}</p>
      <p>Остаток: {product.stock}</p>

      <button onClick={toggleFavorite}>
        {isFavorite ? 'Убрать из избранного' : 'В избранное'}
      </button>

      {product.images && product.images.length > 0 && (
        <>
          <h2>Галерея</h2>
          <div className="product-gallery">
            {product.images.map((image) => (
              <img key={image} src={image} alt={product.title} width="150" />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default ProductPage
