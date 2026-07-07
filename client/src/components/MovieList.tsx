import type { Movie } from '../features/movies/movieTypes';
import MovieItem from './MovieItem';

interface MovieListProps {
  movies: Movie[];
  totalCount: number;
  isFiltered: boolean;
  onEdit: (movie: Movie) => void;
  onDelete: (id: string) => void;
}

export default function MovieList({ movies, totalCount, isFiltered, onEdit, onDelete }: MovieListProps) {
  if (movies.length === 0 && totalCount === 0) {
    return (
      <div className="library-empty">
        <div className="library-empty-icon">🎬</div>
        <h4 className="library-empty-title">Your library is empty</h4>
        <p className="library-empty-sub">
          Discover a movie above or fill in the form to add one manually.
        </p>
      </div>
    );
  }

  if (movies.length === 0 && isFiltered) {
    return (
      <div className="library-empty">
        <div className="library-empty-icon">◎</div>
        <h4 className="library-empty-title">No matching movies</h4>
        <p className="library-empty-sub">
          Try a different search term, filter, or sort order.
        </p>
      </div>
    );
  }

  return (
    <ul className="movie-list-grid">
      {movies.map(movie => (
        <MovieItem
          key={movie._id}
          movie={movie}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
