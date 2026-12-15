import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'

import type { AppDispatch, RootState } from '../app/store'
import { useLoginMutation } from '../features/auth/authApi'
import { setCredentials } from '../features/auth/authSlice'

interface LocationState {
  from?: {
    pathname?: string
  }
}

function LoginPage() {
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const location = useLocation()

  const accessToken = useSelector((state: RootState) => state.auth.accessToken)
  const [login, { isLoading }] = useLoginMutation()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const locationState = location.state as LocationState | null
  const from = locationState?.from?.pathname || '/'

  if (accessToken) {
    return <Navigate to={from} replace />
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErrorMessage('')

    if (!username.trim() || !password.trim()) {
      setErrorMessage('Введите логин и пароль')
      return
    }

    try {
      const data = await login({
        username: username.trim(),
        password,
      }).unwrap()

      dispatch(
        setCredentials({
          user: {
            id: data.id,
            username: data.username,
            email: data.email,
            firstName: data.firstName,
            lastName: data.lastName,
            gender: data.gender,
            image: data.image,
          },
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        })
      )

      navigate(from, { replace: true })
    } catch (err) {
      if (
        typeof err === 'object' &&
        err !== null &&
        'status' in err &&
        (err.status === 400 || err.status === 401)
      ) {
        setErrorMessage('Неверный логин или пароль')
      } else {
        setErrorMessage('Ошибка авторизации. Попробуйте ещё раз')
      }
    }
  }

  return (
    <div className="container">
      <Link to="/">← Вернуться в магазин</Link>

      <div className="form-card">
        <h1>Вход в аккаунт</h1>

        <p className="hint">
          Тестовый аккаунт: <code>emilys</code> / <code>emilyspass</code>
        </p>

        <form className="form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="username">Логин</label>
            <input
              id="username"
              type="text"
              placeholder="Введите логин"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="password">Пароль</label>
            <input
              id="password"
              type="password"
              placeholder="Введите пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {errorMessage && <p className="form-error">{errorMessage}</p>}

          <button type="submit" disabled={isLoading}>
            {isLoading ? 'Вход...' : 'Войти'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default LoginPage
