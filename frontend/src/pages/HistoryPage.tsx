import { useEffect, useState } from "react";
import { Alert, SimpleGrid, Text, Title } from "@mantine/core";
import { Link } from "react-router-dom";
import { getHistory } from "../services/historyService";
import type { HistoryEntry } from "../types/history";
import { imageURL } from "../utils/image";
import fallback from "../assets/fallback.png";
import "../styles/pages/HistoryPage.scss";

const HistoryPage = () => {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function fetchHistory() {
      try {
        const response = await getHistory();
        if (active) setHistory(response);
      } catch {
        if (active) {
          setError("Could not load viewing history. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchHistory();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <main className="history-page">
        <Text className="history-page__status">Loading viewing history...</Text>
      </main>
    );
  }

  return (
    <main className="history-page">
      <header className="history-page__header">
        <div>
          <Title order={1} className="history-page__title">
            Viewing History
          </Title>
          <Text className="history-page__subtitle">
            Movies you have watched.
          </Text>
        </div>
      </header>

      {error && (
        <Alert color="red" mb="md">
          {error}
        </Alert>
      )}

      {history.length === 0 ? (
        <div className="history-page__empty">
          <Title order={3}>No viewing history</Title>
          <Text>You haven't watched any movies yet.</Text>
          <Link className="history-page__explore" to="/">
            Explore movies
          </Link>
        </div>
      ) : (
        <SimpleGrid
          className="history-page__grid"
          cols={{ base: 2, xs: 2, sm: 3, md: 4, lg: 5, xl: 6 }}
          spacing="md"
          verticalSpacing="lg"
        >
          {history.map((entry) => (
            <article className="history-card" key={entry.id}>
              <Link
                className="history-card__link"
                to={`/movies/${entry.movie.tmdb_id}`}
              >
                <img
                  className="history-card__image"
                  src={
                    entry.movie.poster_path
                      ? imageURL(entry.movie.poster_path)
                      : fallback
                  }
                  alt={`${entry.movie.title} poster`}
                  loading="lazy"
                />
                <Text className="history-card__title" fw={500}>
                  {entry.movie.title}
                </Text>
              </Link>

              <Text className="history-card__date" size="sm">
                Watched: {new Date(entry.watched_at).toLocaleString()}
              </Text>
            </article>
          ))}
        </SimpleGrid>
      )}
    </main>
  );
};

export default HistoryPage;
