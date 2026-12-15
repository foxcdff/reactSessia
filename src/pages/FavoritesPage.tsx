
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'

import type { RootState, AppDispatch } from '../app/store'
import { removeFavorite } from '../features/favorites/favoritesSlice'

function FavoritesPage() {
  const dispatch = useDispatch<AppDispatch>()

  const favorites = useSelector(
    (state: RootState) => state.favorites.items
  )

  return (
    <div className="container">
      <h1>Избранное</h1>

      <Link to="/">← Вернуться в магазин</Link>

      {favorites.length === 0 ? (
        <h2>В избранном пока ничего нет</h2>
      ) : (
        <div className="products">
          {favorites.map((product) => (
            <div className="product" key={product.id}>
              <img src={product.thumbnail} alt={product.title} />

              <h3>{product.title}</h3>
              <p>{product.price}$</p>
              <p>{product.category}</p>

              <Link to={`/products/${product.id}`}>
                Подробнее
              </Link>

              <button
                onClick={() => dispatch(removeFavorite(product.id))}
              >
                Убрать из избранного
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default FavoritesPage
