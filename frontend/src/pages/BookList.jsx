import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function BookList() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    api
      .get('/books')
      .then((resp) => {
        setBooks(resp.data.books || []);
        setError(null);
      })
      .catch((err) => {
        setError(err?.response?.data?.error || 'Failed to load books');
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="page">
      <header className="page-header">
        <h1>Explore Books</h1>
        <p>Discover community stories and curated titles.</p>
      </header>

      {loading && <div className="panel">Loading books…</div>}
      {error && <div className="panel panel-error">{error}</div>}

      {!loading && !error && books.length === 0 && (
        <>
          <div className="empty-state" style={{ marginBottom: '32px' }}>
            <div className="empty-state-icon">✨</div>
            <h3>Discover what's trending</h3>
            <p>Our community hasn't published anything yet, but here are some popular previews to explore.</p>
          </div>
          <div className="book-grid">
            {[
              {
                id: 'mock-1',
                title: 'The Crimson Tree',
                description: 'A glowing mystical tree holds the secrets of an ancient past.',
                coverUrl: '/book_cover_fantasy_1773847618475.png',
                tags: ['Fantasy', 'Adventure']
              },
              {
                id: 'mock-2',
                title: 'Neon Shadows',
                description: 'A gripping mystery set in a cyberpunk city filled with rain and glowing neon.',
                coverUrl: '/book_cover_mystery_1773847793963.png',
                tags: ['Thriller', 'Mystery']
              },
              {
                id: 'mock-3',
                title: 'Rose Gold Hearts',
                description: 'An elegant romance about two people who find love in unexpected places.',
                coverUrl: '/book_cover_romance_1773847738773.png',
                tags: ['Romance', 'Contemporary']
              }
            ].map((book) => (
              <div key={book.id} className="book-card" style={{ cursor: 'pointer' }}>
                <div className="book-cover" aria-hidden="true">
                  <img src={book.coverUrl} alt={`${book.title} cover`} loading="lazy" />
                </div>
                <div className="book-meta">
                  <h2 className="book-title">{book.title}</h2>
                  <p className="book-desc">{book.description}</p>
                  <div className="book-tags">
                    {book.tags.map((t) => (
                      <span key={t} className="tag">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {!loading && books.length > 0 && (
        <div className="book-grid">
          {books.map((book) => (
            <Link key={book.id} to={`/books/${book.id}`} className="book-card">
              <div className="book-cover" aria-hidden="true">
                {book.coverUrl ? (
                  <img src={book.coverUrl} alt={`${book.title} cover`} loading="lazy" />
                ) : (
                  <div className="book-cover-placeholder">📖</div>
                )}
              </div>
              <div className="book-meta">
                <h2 className="book-title">{book.title}</h2>
                <p className="book-desc">{book.description || 'No description yet.'}</p>
                <div className="book-tags">
                  {book.tags?.map((t) => (
                    <span key={t} className="tag">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
