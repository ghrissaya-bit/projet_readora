// Mock users (no backend). New accounts created on the Register page are
// added to React state and persisted in localStorage.

const day = 86400000
const daysAgo = (n) => new Date(Date.now() - n * day).toISOString()
const daysFromNow = (n) => new Date(Date.now() + n * day).toISOString()

export const initialUsers = [
  {
    id: 'u1',
    name: 'Sara El Idrissi',
    email: 'demo@readora.com',
    password: 'readora123',
    memberSince: '2025-09-01T00:00:00.000Z',
    favorites: ['pride-and-prejudice', 'the-little-prince', 'dont-make-me-think'],
    loans: [
      { bookId: 'clean-code', borrowedAt: daysAgo(5), dueAt: daysFromNow(9), returnedAt: null },
      { bookId: 'sapiens', borrowedAt: daysAgo(70), dueAt: daysAgo(56), returnedAt: daysAgo(58) },
      { bookId: 'murder-on-the-orient-express', borrowedAt: daysAgo(120), dueAt: daysAgo(106), returnedAt: daysAgo(110) },
    ],
    progress: { frankenstein: 1, meditations: 0 },
  },
]
