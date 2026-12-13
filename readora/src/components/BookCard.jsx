import { Link, useLocation, useNavigate } from 'react-router-dom'
import BookCover from './BookCover'
import TypeBadge from './TypeBadge'
import { HeartIcon } from './Icons'
import { useApp } from '../context/AppContext'

export function availabilityText(book, copies) {
  if (book.type === 'digital') return { text: 'Read online', tone: 'ok' }
  if (copies > 0) return { text: `${copies} ${copies === 1 ? 'copy' : 'copies'} available`, tone: 'ok' }
  return { text: 'Currently unavailable', tone: 'off' }
}

export default function BookCard({ book }) {
  const { isFavorite, toggleFavorite, copiesLeft } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const fav = isFavorite(book.id)
  const status = availabilityText(book, copiesLeft(book))

  const onFavorite = () => {
    const result = toggleFavorite(book.id)
    if (result.needsLogin) {
      navigate('/login', { state: { from: location.pathname + location.search, message: 'Log in to save favorites.' } })
    }
  }

  return (
    <article className="book-card">
      <div className="book-card__media">
        <Link to={`/books/${book.id}`} aria-label={`${book.title}, details`} tabIndex={-1}>
          <BookCover book={book} />
        </Link>
        <TypeBadge type={book.type} />
        <button
          type="button"
          className={`fav-btn ${fav ? 'is-active' : ''}`}
          onClick={onFavorite}
          aria-pressed={fav}
          aria-label={fav ? `Remove ${book.title} from favorites` : `Add ${book.title} to favorites`}
        >
          <HeartIcon filled={fav} width={18} height={18} />
        </button>
      </div>
      <div className="book-card__body">
        <p className="book-card__category">{book.category}</p>
        <h3 className="book-card__title">
          <Link to={`/books/${book.id}`}>{book.title}</Link>
        </h3>
        <p className="book-card__author">{book.author}</p>
        <p className={`status status--${status.tone}`}>
          <span className="status__dot" aria-hidden="true" />
          {status.text}
        </p>
      </div>
    </article>
  )
}
