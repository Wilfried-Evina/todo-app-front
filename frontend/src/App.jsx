import { useEffect, useMemo, useState } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import AuthForm from './components/AuthForm'
import TodoForm from './components/TodoForm'
import TodoList from './components/TodoList'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

function App() {
  const [todos, setTodos] = useState([])
  const [statusFilter, setStatusFilter] = useState('all')
  const [authError, setAuthError] = useState('')
  const [loading, setLoading] = useState(false)
  const [token, setToken] = useState(() => localStorage.getItem('token') || '')
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user')
    return storedUser ? JSON.parse(storedUser) : null
  })
  const navigate = useNavigate()

  useEffect(() => {
    if (!token) return

    const loadTodos = async () => {
      try {
        const response = await fetch(`${API_URL}/todos`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (response.status === 401) {
          handleLogout()
          return
        }

        const data = await response.json()
        setTodos(Array.isArray(data) ? data : [])
      } catch (error) {
        console.error('Cannot fetch todos:', error)
      }
    }

    loadTodos()
  }, [token])

  const handleAuthSubmit = async ({ mode, name, email, password }) => {
    setAuthError('')
    setLoading(true)

    try {
      if (mode === 'register') {
        const registerResponse = await fetch(`${API_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password }),
        })

        if (!registerResponse.ok) {
          const payload = await registerResponse.json()
          throw new Error(payload.message || 'Inscription echouee.')
        }

        navigate('/login')
        setAuthError('Inscription reussie. Connecte-toi.')
        return
      }

      const loginResponse = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const loginPayload = await loginResponse.json()

      if (!loginResponse.ok) {
        throw new Error(loginPayload.message || 'Connexion echouee.')
      }

      localStorage.setItem('token', loginPayload.token)
      localStorage.setItem('user', JSON.stringify(loginPayload.user))
      setToken(loginPayload.token)
      setUser(loginPayload.user)
      setAuthError('')
      navigate('/app')
    } catch (error) {
      setAuthError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken('')
    setUser(null)
    setTodos([])
    navigate('/login')
  }

  const addTodo = async (title) => {
    const response = await fetch(`${API_URL}/todos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title }),
    })
    if (!response.ok) return
    const createdTodo = await response.json()
    setTodos((previousTodos) => [createdTodo, ...previousTodos])
  }

  const moveTodo = async (id, status) => {
    const response = await fetch(`${API_URL}/todos/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    })
    if (!response.ok) return
    const updatedTodo = await response.json()
    setTodos((previousTodos) =>
      previousTodos.map((todo) => (todo.id === id ? updatedTodo : todo)),
    )
  }

  const deleteTodo = async (id) => {
    const response = await fetch(`${API_URL}/todos/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!response.ok) return
    setTodos((previousTodos) => previousTodos.filter((todo) => todo.id !== id))
  }

  const filteredTodos = useMemo(() => {
    if (statusFilter === 'all') return todos
    return todos.filter((todo) => (todo.status || 'todo') === statusFilter)
  }, [statusFilter, todos])

  const remainingCount = todos.filter((todo) => (todo.status || 'todo') !== 'done').length

  const renderAuth = (mode) => (
    <main className="app">
      <AuthForm
        mode={mode}
        loading={loading}
        errorMessage={authError}
        onSubmit={(data) => handleAuthSubmit({ ...data, mode })}
      />
    </main>
  )

  const renderApp = () => (
    <main className="app">
      <section className="todo-card">
        <header className="todo-header">
          <h1>ToDo App</h1>
          <p>
            Bienvenue {user?.name || 'utilisateur'} - organise tes journees avec style.
          </p>
          <button type="button" className="logout-btn" onClick={handleLogout}>
            Deconnexion
          </button>
        </header>

        <TodoForm onAddTodo={addTodo} />

        <div className="todo-toolbar">
          <p className="todo-count">
            {remainingCount} tache{remainingCount > 1 ? 's' : ''} restante
            {remainingCount > 1 ? 's' : ''}
          </p>
          <div className="filters" role="group" aria-label="Filtrer les statuts">
            <button
              type="button"
              className={statusFilter === 'all' ? 'is-active' : ''}
              onClick={() => setStatusFilter('all')}
            >
              Toutes
            </button>
            <button
              type="button"
              className={statusFilter === 'todo' ? 'is-active' : ''}
              onClick={() => setStatusFilter('todo')}
            >
              A faire
            </button>
            <button
              type="button"
              className={statusFilter === 'in_progress' ? 'is-active' : ''}
              onClick={() => setStatusFilter('in_progress')}
            >
              En cours
            </button>
            <button
              type="button"
              className={statusFilter === 'done' ? 'is-active' : ''}
              onClick={() => setStatusFilter('done')}
            >
              Terminees
            </button>
          </div>
        </div>

        <TodoList todos={filteredTodos} onDeleteTodo={deleteTodo} onMoveTodo={moveTodo} />
      </section>
    </main>
  )

  return (
    <Routes>
      <Route path="/" element={<Navigate to={token ? '/app' : '/login'} replace />} />
      <Route path="/login" element={renderAuth('login')} />
      <Route path="/register" element={renderAuth('register')} />
      <Route path="/app" element={token ? renderApp() : <Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to={token ? '/app' : '/login'} replace />} />
    </Routes>
  )
}

export default App
