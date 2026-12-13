import { useEffect, useState } from "react";
import { Alert, Button, Loader, SimpleGrid, Text, Title } from "@mantine/core";
import { Link } from "react-router-dom";
import {
  getWatchlist,
  removeFromWatchlist,
} from "../services/watchlistService";
import type { UserMovieEntry } from "../types/watchlist";
import { imageURL } from "../utils/image";
import fallback from "../assets/fallback.png";
import "../styles/pages/WatchlistPage.scss";

const WatchlistPage = () => {
  const [watchlist, setWatchlist] = useState<UserMovieEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchWatchlist() {
      try {
        const response = await getWatchlist();
        if (!cancelled) setWatchlist(response);
      } catch {
        if (!cancelled) {
          setError("Could not load your watchlist. Please try again.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void fetchWatchlist();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleRemove(entryId: number) {
    setError(null);

    try {
      await removeFromWatchlist(entryId);
      setWatchlist((current) =>
        current.filter((entry) => entry.id !== entryId)
      );
    } catch {
      setError("Could not remove this movie from your watchlist.");
    }
  }

  return (
    <main className="watchlist-page">
      <header className="watchlist-page__header">
        <Title order={1} className="watchlist-page__title">
          My Watchlist
        </Title>
        <Text className="watchlist-page__subtitle">
          Movies you want to watch later.
        </Text>
      </header>

      {error && (
        <Alert color="red" mb="lg" title="Something went wrong">
          {error}
        </Alert>
      )}

      {loading ? (
        <div className="watchlist-page__status">
          <Loader size="lg" />
          <Text c="dimmed">Loading your watchlist...</Text>
        </div>
      ) : watchlist.length === 0 ? (
        <div className="watchlist-page__empty">
          <Title order={3}>Your watchlist is empty</Title>
          <Text c="dimmed" ta="center" mt="xs">
            Explore movies and add the ones you want to watch.
          </Text>
          <Button component={Link} to="/movies" mt="lg">
            Discover movies
          </Button>
        </div>
      ) : (
        <SimpleGrid
          className="watchlist-page__grid"
          cols={{ base: 2, xs: 2, sm: 3, md: 4, lg: 5, xl: 6 }}
          spacing={{ base: "sm", sm: "lg" }}
          verticalSpacing={{ base: "lg", sm: "xl" }}
        >
          {watchlist.map((entry) => (
            <article className="watchlist-card" key={entry.id}>
              <Link
                to={`/movies/${entry.movie.tmdb_id}`}
                className="watchlist-card__link"
              >
                <img
                  className="watchlist-card__image"
                  src={
                    entry.movie.poster_path
                      ? imageURL(entry.movie.poster_path)
                      : fallback
                  }
                  alt={entry.movie.title}
                />
                <Text className="watchlist-card__title" fw={600}>
                  {entry.movie.title}
                </Text>
              </Link>

              <Button
                className="watchlist-card__button"
                color="red"
                variant="light"
                fullWidth
                onClick={() => void handleRemove(entry.id)}
              >
                Remove
              </Button>
            </article>
          ))}
        </SimpleGrid>
      )}
    </main>
  );
};

export default WatchlistPage;
