import { Link } from 'react-router-dom'
import BookCard from '../components/BookCard'
import BookCover from '../components/BookCover'
import { useApp } from '../context/AppContext'
import { books, getBook } from '../data/books'
import { daysUntil, formatDate, initials } from '../utils'

const digitalBooks = books.filter((b) => b.type === 'digital')

export default function MyLibrary() {
  const { user, logout, returnBook, getProgress } = useApp()

  const favorites = user.favorites.map(getBook).filter(Boolean)
  const current = user.loans.filter((l) => !l.returnedAt)
  const history = user.loans
    .filter((l) => l.returnedAt)
    .sort((a, b) => new Date(b.returnedAt) - new Date(a.returnedAt))
  const started = digitalBooks.filter((b) => user.progress?.[b.id] !== undefined)

  const stats = [
    { label: 'Favorites', value: favorites.length },
    { label: 'Borrowed now', value: current.length },
    { label: 'Books returned', value: history.length },
    { label: 'eBooks started', value: started.length },
  ]

  return (
    <div className="page">
      <section className="page-head">
        <div className="container">
          <p className="eyebrow">Dashboard</p>
          <h1>My Library</h1>
        </div>
      </section>

      <div className="container library">
        <aside className="profile">
          <div className="profile__card">
            <span className="avatar avatar--lg">{initials(user.name)}</span>
            <h2>{user.name}</h2>
            <p className="profile__email">{user.email}</p>
            <p className="profile__since">Member since {formatDate(user.memberSince)}</p>
            <dl className="profile__stats">
              {stats.map((s) => (
                <div key={s.label}>
                  <dd>{s.value}</dd>
                  <dt>{s.label}</dt>
                </div>
              ))}
            </dl>
            <button type="button" className="btn btn--outline btn--block" onClick={logout}>
              Log out
            </button>
          </div>
          <nav className="profile__nav" aria-label="Library sections">
            <a href="#borrowed">Currently borrowed</a>
            <a href="#favorites">Favorites</a>
            <a href="#ebooks">Digital books</a>
            <a href="#history">Borrowing history</a>
          </nav>
        </aside>

        <div className="library__main">
          {/* Currently borrowed */}
          <section id="borrowed" className="panel">
            <header className="panel__head">
              <h2>Currently borrowed</h2>
              <span className="count-pill">{current.length} / 3</span>
            </header>
            {current.length === 0 ? (
              <p className="panel__empty">
                You have no borrowed books. <Link to="/catalogue?type=physical">Browse physical books</Link>.
              </p>
            ) : (
              <ul className="loan-list">
                {current.map((loan) => {
                  const book = getBook(loan.bookId)
                  const left = daysUntil(loan.dueAt)
                  const late = left < 0
                  return (
                    <li key={loan.bookId} className="loan">
                      <Link to={`/books/${book.id}`} className="loan__cover" aria-label={`${book.title}, details`}>
                        <BookCover book={book} />
                      </Link>
                      <div className="loan__info">
                        <h3><Link to={`/books/${book.id}`}>{book.title}</Link></h3>
                        <p>{book.author}</p>
                        <p className="loan__dates">Borrowed {formatDate(loan.borrowedAt)} · Due {formatDate(loan.dueAt)}</p>
                        <p className={`loan__badge ${late || left <= 3 ? 'is-warning' : ''}`}>
                          {late ? `${Math.abs(left)} days overdue` : left === 0 ? 'Due today' : `${left} days left`}
                        </p>
                      </div>
                      <button type="button" className="btn btn--outline btn--sm" onClick={() => returnBook(book.id)}>
                        Return book
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          {/* Favorites */}
          <section id="favorites" className="panel">
            <header className="panel__head">
              <h2>Favorites</h2>
              <span className="count-pill">{favorites.length}</span>
            </header>
            {favorites.length === 0 ? (
              <p className="panel__empty">
                No favorites yet. Tap the heart on any book to save it here. <Link to="/catalogue">Explore the catalogue</Link>.
              </p>
            ) : (
              <div className="grid grid--3 grid--compact">
                {favorites.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
            )}
          </section>

          {/* Digital books */}
          <section id="ebooks" className="panel">
            <header className="panel__head">
              <h2>Digital books</h2>
              <span className="count-pill">{digitalBooks.length} available</span>
            </header>
            <ul className="ebook-list">
              {digitalBooks.map((book) => {
                const page = getProgress(book.id)
                const touched = user.progress?.[book.id] !== undefined
                const percent = touched ? Math.round(((page + 1) / book.reading.length) * 100) : 0
                return (
                  <li key={book.id} className="ebook">
                    <div className="ebook__cover"><BookCover book={book} /></div>
                    <div className="ebook__info">
                      <h3><Link to={`/books/${book.id}`}>{book.title}</Link></h3>
                      <p>{book.author}</p>
                      <div className="bar" aria-hidden="true"><span style={{ width: `${percent}%` }} /></div>
                      <p className="ebook__pct">{touched ? `${percent}% read` : 'Not started'}</p>
                    </div>
                    <Link to={`/read/${book.id}`} className="btn btn--primary btn--sm">
                      {touched ? 'Continue' : 'Start reading'}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>

          {/* History */}
          <section id="history" className="panel">
            <header className="panel__head">
              <h2>Borrowing history</h2>
              <span className="count-pill">{history.length}</span>
            </header>
            {history.length === 0 ? (
              <p className="panel__empty">Books you return will appear here.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th scope="col">Book</th>
                      <th scope="col">Borrowed</th>
                      <th scope="col">Returned</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((loan) => {
                      const book = getBook(loan.bookId)
                      return (
                        <tr key={`${loan.bookId}-${loan.borrowedAt}`}>
                          <td>
                            <Link to={`/books/${book.id}`}>{book.title}</Link>
                            <span className="table__sub">{book.author}</span>
                          </td>
                          <td>{formatDate(loan.borrowedAt)}</td>
                          <td>{formatDate(loan.returnedAt)}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
