
import { Link, useParams } from 'react-router-dom'
import { useGetProductQuery } from '../features/products/productsApi'

function ProductPage() {
  const { id } = useParams()
  const { data, isLoading, isError } = useGetProductQuery(Number(id), {
    skip: !id || isNaN(Number(id)),
  })

  if (isLoading) return <h2>Загрузка...</h2>
  if (isError || !data) return <h2>Товар не найден</h2>

  return (
    <div className="container">
      <Link to="/">← Назад к списку</Link>

      <h1>{data.title}</h1>
      <img src={data.thumbnail} alt={data.title} width="250" />
      <p>{data.description}</p>
      <p>Цена: {data.price}$</p>
      <p>Бренд: {data.brand}</p>
      <p>Категория: {data.category}</p>
      <p>Рейтинг: {data.rating}</p>
      <p>Остаток: {data.stock}</p>

      <h2>Галерея</h2>
      {data.images.map((image) => (
        <img key={image} src={image} alt={data.title} width="150" />
      ))}
    </div>
  )
}

export default ProductPage
