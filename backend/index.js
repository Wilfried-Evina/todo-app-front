import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 4000
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me'
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173'
const DB_PATH = path.join(__dirname, 'db.json')
const ALLOWED_ORIGINS = CLIENT_ORIGIN.split(',').map((origin) => origin.trim())

if (!fs.existsSync(DB_PATH)) {
  fs.writeFileSync(DB_PATH, JSON.stringify({ users: [], todos: [] }, null, 2))
}

const readDb = () => JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'))
const writeDb = (data) => fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2))

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow tools and same-origin requests without Origin header.
      if (!origin) return callback(null, true)

      const isExplicitlyAllowed = ALLOWED_ORIGINS.includes(origin)
      const isLocalhost =
        /^http:\/\/localhost:\d+$/.test(origin) || /^http:\/\/127\.0\.0\.1:\d+$/.test(origin)

      if (isExplicitlyAllowed || isLocalhost) {
        return callback(null, true)
      }

      return callback(new Error('Not allowed by CORS'))
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
)
app.use(helmet())
app.use(express.json())
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    message: 'Too many requests, please try again later.',
  }),
)

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many login attempts, please try again later.',
})

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token missing.' })
  }

  const token = authHeader.split(' ')[1]
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    req.userId = payload.userId
    return next()
  } catch {
    return res.status(401).json({ message: 'Invalid token.' })
  }
}

app.post('/api/auth/register', authLimiter, async (req, res) => {
  const { name, email, password } = req.body
  if (!name || !email || !password || password.length < 6) {
    return res.status(400).json({ message: 'Invalid registration data.' })
  }

  const db = readDb()
  const normalizedEmail = String(email).trim().toLowerCase()
  const alreadyExists = db.users.some((user) => user.email === normalizedEmail)

  if (alreadyExists) {
    return res.status(409).json({ message: 'Email already used.' })
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const user = {
    id: crypto.randomUUID(),
    name: String(name).trim(),
    email: normalizedEmail,
    passwordHash,
  }

  db.users.push(user)
  writeDb(db)

  return res.status(201).json({ message: 'User created successfully.' })
})

app.post('/api/auth/login', authLimiter, async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' })
  }

  const db = readDb()
  const normalizedEmail = String(email).trim().toLowerCase()
  const user = db.users.find((currentUser) => currentUser.email === normalizedEmail)

  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials.' })
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash)
  if (!isPasswordValid) {
    return res.status(401).json({ message: 'Invalid credentials.' })
  }

  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '8h' })
  return res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email },
  })
})

app.get('/api/todos', authMiddleware, (req, res) => {
  const db = readDb()
  const userTodos = db.todos.filter((todo) => todo.userId === req.userId)
  return res.json(userTodos)
})

app.post('/api/todos', authMiddleware, (req, res) => {
  const { title, category } = req.body
  if (!title || !String(title).trim()) {
    return res.status(400).json({ message: 'Title is required.' })
  }

  const db = readDb()
  const newTodo = {
    id: crypto.randomUUID(),
    userId: req.userId,
    title: String(title).trim(),
    category: category ? String(category).trim() : 'Personnel',
    status: 'todo',
    completed: false,
    createdAt: new Date().toISOString(),
  }

  db.todos.unshift(newTodo)
  writeDb(db)
  return res.status(201).json(newTodo)
})

app.patch('/api/todos/:id/toggle', authMiddleware, (req, res) => {
  const db = readDb()
  const todo = db.todos.find(
    (currentTodo) => currentTodo.id === req.params.id && currentTodo.userId === req.userId,
  )

  if (!todo) {
    return res.status(404).json({ message: 'Todo not found.' })
  }

  todo.completed = !todo.completed
  todo.status = todo.completed ? 'done' : 'todo'
  writeDb(db)
  return res.json(todo)
})

app.patch('/api/todos/:id', authMiddleware, (req, res) => {
  const db = readDb()
  const todo = db.todos.find(
    (currentTodo) => currentTodo.id === req.params.id && currentTodo.userId === req.userId,
  )

  if (!todo) {
    return res.status(404).json({ message: 'Todo not found.' })
  }

  const { title, category, status } = req.body

  if (typeof title === 'string' && title.trim()) {
    todo.title = title.trim()
  }

  if (typeof category === 'string' && category.trim()) {
    todo.category = category.trim()
  }

  if (['todo', 'in_progress', 'done'].includes(status)) {
    todo.status = status
    todo.completed = status === 'done'
  }

  writeDb(db)
  return res.json(todo)
})

app.delete('/api/todos/:id', authMiddleware, (req, res) => {
  const db = readDb()
  const todoIndex = db.todos.findIndex(
    (currentTodo) => currentTodo.id === req.params.id && currentTodo.userId === req.userId,
  )

  if (todoIndex === -1) {
    return res.status(404).json({ message: 'Todo not found.' })
  }

  db.todos.splice(todoIndex, 1)
  writeDb(db)
  return res.status(204).send()
})

app.get('/api/health', (_req, res) => {
  return res.json({ ok: true })
})

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`)
})
