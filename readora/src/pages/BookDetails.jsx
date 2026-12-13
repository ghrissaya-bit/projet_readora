import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import BookCover from '../components/BookCover'
import BookCard, { availabilityText } from '../components/BookCard'
import TypeBadge from '../components/TypeBadge'
import { HeartIcon, StarIcon, ChevronRight, BookIcon, ClockIcon } from '../components/Icons'
import { books, getBook } from '../data/books'
import { useApp } from '../context/AppContext'
import { formatDate, LOAN_DAYS, MAX_LOANS } from '../utils'

export default function BookDetails() {
  const { id } = useParams()
  const book = getBook(id)
  const navigate = useNavigate()
  const location = useLocation()
  const { user, isFavorite, toggleFavorite, copiesLeft, activeLoan, borrowBook, getProgress, notify } = useApp()

  if (!book) {
    return (
      <section className="container page-empty">
        <p className="eyebrow">Book not found</p>
        <h1>We could not find this book</h1>
        <Link to="/catalogue" className="btn btn--primary">Back to the catalogue</Link>
      </section>
    )
  }

  const digital = book.type === 'digital'
  const fav = isFavorite(book.id)
  const copies = copiesLeft(book)
  const status = availabilityText(book, copies)
  const loan = activeLoan(book.id)
  const saved = getProgress(book.id)
  const related = books.filter((b) => b.category === book.category && b.id !== book.id).slice(0, 4)

  const goLogin = (message) =>
    navigate('/login', { state: { from: location.pathname, message } })

  const onFavorite = () => {
    if (toggleFavorite(book.id).needsLogin) goLogin('Log in to save favorites.')
  }

  const onBorrow = () => {
    const result = borrowBook(book.id)
    if (result.needsLogin) goLogin('Log in to borrow this book.')
    else if (!result.ok) notify(result.error)
  }

  const meta = [
    ['Author', book.author],
    ['Category', book.category],
    ['First published', book.yearLabel],
    ['Publisher', book.publisher],
    ['Language', book.language],
    digital ? ['Format', `Online reader · ${book.reading.length} pages (sample)`] : ['Pages', book.pages],
  ]

  return (
    <div className="page">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight width={14} height={14} />
          <Link to="/catalogue">Catalogue</Link>
          <ChevronRight width={14} height={14} />
          <span aria-current="page">{book.title}</span>
        </nav>

        <article className="details">
          <div className="details__cover">
            <BookCover book={book} />
          </div>

          <div className="details__info">
            <div className="details__tags">
              <TypeBadge type={book.type} inline />
              <Link to={`/catalogue?category=${encodeURIComponent(book.category)}`} className="tag">
                {book.category}
              </Link>
            </div>
            <h1>{book.title}</h1>
            <p className="details__author">by {book.author}</p>
            <p className="rating rating--lg">
              <StarIcon width={16} height={16} /> {book.rating.toFixed(1)} <span>/ 5 reader rating</span>
            </p>

            <p className={`status status--${status.tone} status--lg`}>
              <span className="status__dot" aria-hidden="true" />
              {digital ? 'Available now · read online' : status.text}
            </p>

            <p className="details__desc">{book.description}</p>

            <div className="details__actions">
              {digital ? (
                <Link to={`/read/${book.id}`} className="btn btn--primary btn--lg">
                  <BookIcon width={18} height={18} />
                  {saved > 0 ? `Continue reading (page ${saved + 1})` : 'Read Online'}
                </Link>
              ) : loan ? (
                <button type="button" className="btn btn--primary btn--lg" disabled>
                  Borrowed · due {formatDate(loan.dueAt)}
                </button>
              ) : (
                <button type="button" className="btn btn--primary btn--lg" onClick={onBorrow} disabled={copies <= 0}>
                  {copies > 0 ? 'Borrow this book' : 'Currently unavailable'}
                </button>
              )}

              <button
                type="button"
                className={`btn btn--outline btn--lg ${fav ? 'is-active' : ''}`}
                onClick={onFavorite}
                aria-pressed={fav}
              >
                <HeartIcon filled={fav} width={18} height={18} />
                {fav ? 'In your favorites' : 'Add to Favorites'}
              </button>
            </div>

            {!digital && (
              <p className="details__note">
                <ClockIcon width={16} height={16} />
                {loan ? (
                  <>
                    This book is in <Link to="/library">your library</Link>. You can return it from there.
                  </>
                ) : (
                  <>
                    Loans last {LOAN_DAYS} days, up to {MAX_LOANS} books at a time.
                    {!user && ' You will be asked to log in.'}
                  </>
                )}
              </p>
            )}

            <dl className="meta">
              {meta.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </article>

        {related.length > 0 && (
          <section className="section section--flush">
            <header className="section__head">
              <h2>More in {book.category}</h2>
              <Link to={`/catalogue?category=${encodeURIComponent(book.category)}`} className="link-arrow">
                See all
              </Link>
            </header>
            <div className="grid grid--4">
              {related.map((b) => (
                <BookCard key={b.id} book={b} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
