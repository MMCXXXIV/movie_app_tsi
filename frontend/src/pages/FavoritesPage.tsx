import { useEffect, useState } from "react";
import { Alert, Button, SimpleGrid, Text, Title } from "@mantine/core";
import { Link } from "react-router-dom";
import {
  getFavorites,
  removeFromFavorites,
} from "../services/favoritesService";
import type { UserMovieEntry } from "../types/watchlist";
import { imageURL } from "../utils/image";
import fallback from "../assets/fallback.png";
import "../styles/pages/FavoritesPage.scss";

const FavoritesPage = () => {
  const [favorites, setFavorites] = useState<UserMovieEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function fetchFavorites() {
      try {
        const response = await getFavorites();
        if (active) setFavorites(response);
      } catch {
        if (active) {
          setError("Could not load favorites. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchFavorites();

    return () => {
      active = false;
    };
  }, []);

  async function handleRemove(entryId: number) {
    try {
      await removeFromFavorites(entryId);
      setFavorites((current) =>
        current.filter((entry) => entry.id !== entryId)
      );
    } catch {
      setError("Could not remove this favorite. Please try again.");
    }
  }

  if (loading) {
    return (
      <main className="favorites-page">
        <Text className="favorites-page__status">Loading favorites...</Text>
      </main>
    );
  }

  return (
    <main className="favorites-page">
      <header className="favorites-page__header">
        <div>
          <Title order={1} className="favorites-page__title">
            Favorites
          </Title>
          <Text className="favorites-page__subtitle">
            Your favorite movies in one place.
          </Text>
        </div>
      </header>

      {error && (
        <Alert color="red" mb="md">
          {error}
        </Alert>
      )}

      {favorites.length === 0 ? (
        <div className="favorites-page__empty">
          <Title order={3}>No favorites yet</Title>
          <Text>You haven't added any favorite movies yet.</Text>
          <Button component={Link} to="/" mt="md">
            Explore movies
          </Button>
        </div>
      ) : (
        <SimpleGrid
          className="favorites-page__grid"
          cols={{ base: 2, xs: 2, sm: 3, md: 4, lg: 5, xl: 6 }}
          spacing="md"
          verticalSpacing="lg"
        >
          {favorites.map((entry) => (
            <article className="favorites-card" key={entry.id}>
              <Link
                className="favorites-card__link"
                to={`/movies/${entry.movie.tmdb_id}`}
              >
                <img
                  className="favorites-card__image"
                  src={
                    entry.movie.poster_path
                      ? imageURL(entry.movie.poster_path)
                      : fallback
                  }
                  alt={`${entry.movie.title} poster`}
                  loading="lazy"
                />
                <Text className="favorites-card__title" fw={500}>
                  {entry.movie.title}
                </Text>
              </Link>

              <Button
                className="favorites-card__button"
                color="red"
                variant="light"
                fullWidth
                onClick={() => void handleRemove(entry.id)}
              >
                Remove favorite
              </Button>
            </article>
          ))}
        </SimpleGrid>
      )}
    </main>
  );
};

export default FavoritesPage;
