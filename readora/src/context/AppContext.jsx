import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { initialUsers } from '../data/users'
import { getBook } from '../data/books'
import { LOAN_DAYS, MAX_LOANS } from '../utils'

const STORAGE_KEY = 'readora.session.v1'
const AppContext = createContext(null)

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* storage unavailable: fall back to mock data */
  }
  return null
}

export function AppProvider({ children }) {
  const [users, setUsers] = useState(() => loadSaved()?.users ?? initialUsers)
  const [currentId, setCurrentId] = useState(() => loadSaved()?.currentId ?? null)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ users, currentId }))
    } catch {
      /* ignore */
    }
  }, [users, currentId])

  const user = users.find((u) => u.id === currentId) ?? null

  const notify = useCallback((message) => setToast({ id: Date.now(), message }), [])
  const dismissToast = useCallback(() => setToast(null), [])

  const updateUser = useCallback(
    (id, fn) => setUsers((list) => list.map((u) => (u.id === id ? fn(u) : u))),
    []
  )

  /* ------------------------------ auth ------------------------------ */
  const login = (email, password) => {
    const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
    if (!found || found.password !== password) {
      return { ok: false, error: 'Incorrect email or password.' }
    }
    setCurrentId(found.id)
    return { ok: true }
  }

  const register = ({ name, email, password }) => {
    if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      return { ok: false, error: 'An account with this email already exists.' }
    }
    const created = {
      id: `u${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      password,
      memberSince: new Date().toISOString(),
      favorites: [],
      loans: [],
      progress: {},
    }
    setUsers((list) => [...list, created])
    setCurrentId(created.id)
    return { ok: true }
  }

  const logout = () => {
    setCurrentId(null)
    notify('You have been logged out.')
  }

  /* ---------------------------- favorites ---------------------------- */
  const isFavorite = (bookId) => !!user?.favorites.includes(bookId)

  const toggleFavorite = (bookId) => {
    if (!user) return { needsLogin: true }
    const removing = user.favorites.includes(bookId)
    updateUser(user.id, (u) => ({
      ...u,
      favorites: removing ? u.favorites.filter((id) => id !== bookId) : [...u.favorites, bookId],
    }))
    notify(removing ? 'Removed from your favorites.' : 'Added to your favorites.')
    return { needsLogin: false }
  }

  /* ------------------------------ loans ------------------------------ */
  const activeLoansFor = (u) => (u ? u.loans.filter((l) => !l.returnedAt) : [])

  // Copies left for a physical book: total copies, minus copies held by
  // other (simulated) members, minus loans by every account in this browser.
  const copiesLeft = (book) => {
    if (book.type !== 'physical') return null
    const held = users.flatMap((u) => u.loans).filter((l) => l.bookId === book.id && !l.returnedAt).length
    return Math.max(0, book.copies - book.othersBorrowed - held)
  }

  const activeLoan = (bookId) => activeLoansFor(user).find((l) => l.bookId === bookId) ?? null

  const borrowBook = (bookId) => {
    if (!user) return { ok: false, needsLogin: true }
    const book = getBook(bookId)
    if (!book || book.type !== 'physical') return { ok: false, error: 'This book cannot be borrowed.' }
    if (activeLoan(bookId)) return { ok: false, error: 'You already have this book.' }
    if (copiesLeft(book) <= 0) return { ok: false, error: 'No copy is available right now.' }
    if (activeLoansFor(user).length >= MAX_LOANS) {
      return { ok: false, error: `You can borrow up to ${MAX_LOANS} books at the same time.` }
    }
    const now = Date.now()
    updateUser(user.id, (u) => ({
      ...u,
      loans: [
        ...u.loans,
        {
          bookId,
          borrowedAt: new Date(now).toISOString(),
          dueAt: new Date(now + LOAN_DAYS * 86400000).toISOString(),
          returnedAt: null,
        },
      ],
    }))
    notify(`“${book.title}” is yours for ${LOAN_DAYS} days.`)
    return { ok: true }
  }

  const returnBook = (bookId) => {
    if (!user) return
    updateUser(user.id, (u) => ({
      ...u,
      loans: u.loans.map((l) =>
        l.bookId === bookId && !l.returnedAt ? { ...l, returnedAt: new Date().toISOString() } : l
      ),
    }))
    notify('Book returned. Thank you!')
  }

  /* ----------------------------- reading ----------------------------- */
  const getProgress = (bookId) => user?.progress?.[bookId] ?? 0

  const setProgress = useCallback(
    (bookId, pageIndex) => {
      if (!currentId) return
      setUsers((list) =>
        list.map((u) =>
          u.id === currentId && (u.progress?.[bookId] ?? 0) !== pageIndex
            ? { ...u, progress: { ...u.progress, [bookId]: pageIndex } }
            : u
        )
      )
    },
    [currentId]
  )

  const value = useMemo(
    () => ({
      user,
      toast,
      notify,
      dismissToast,
      login,
      register,
      logout,
      isFavorite,
      toggleFavorite,
      copiesLeft,
      activeLoan,
      borrowBook,
      returnBook,
      getProgress,
      setProgress,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [users, currentId, toast, setProgress]
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = () => useContext(AppContext)
