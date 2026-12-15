import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <div className="container">
      <h1>404 - Страница не найдена</h1>
      <Link to="/">Вернуться в магазин</Link>
    </div>
  )
}

export default NotFoundPage