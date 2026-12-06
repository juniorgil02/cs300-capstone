
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Link,
  Routes,
  Route,
  useParams,
  useLocation,
} from "react-router";
import "./styles.css";

function Layout({ children }) {
  return (
    <>
      <header className="site-header">
        <h1>Game Session Planner</h1>
        <nav aria-label="Main navigation">
          <Link to="/">Game Catalog</Link>
          <Link to="/sessions/new">Add Session</Link>
          <Link to="/sessions">Planned Sessions</Link>
        </nav>
      </header>

      <main id="main-content" tabIndex="-1">
        {children}
      </main>
    </>
  );
}

function RouteFocus() {
  const location = useLocation();

  useEffect(() => {
    const titles = {
      "/": "Game Catalog",
      "/sessions/new": "Add Session",
      "/sessions": "Planned Sessions",
    };

    let pageTitle = titles[location.pathname];

    if (location.pathname.startsWith("/games/")) {
      pageTitle = "Game Details";
    }

    if (!pageTitle) {
      pageTitle = "Page Not Found";
    }

    document.title = `${pageTitle} | Game Session Planner`;

    const heading = document.querySelector("main h2");

    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus();
    }
  }, [location.pathname]);

  return null;
}

function RetryButton({ onRetry }) {
  return (
    <button type="button" onClick={onRetry}>
      Retry
    </button>
  );
}

function GameCatalog({ games, loading, error, onRetry }) {
  if (loading) return <p>Loading games...</p>;

  if (error) {
    return (
      <>
        <h2>Unable to Load Games</h2>
        <p role="alert">{error}</p>
        <RetryButton onRetry={onRetry} />
      </>
    );
  }

  return (
    <>
      <h2>Browse Games</h2>
      <p>Choose a game to view its details.</p>

      <section className="game-list">
        {games.map((game) => (
          <article className="game-card" key={game.id}>
            <h3>{game.title}</h3>
            <p>Creator: {game.creator}</p>
            <p>Category: {game.category}</p>
            <p>Estimated time: {game.minutes} minutes</p>
            <Link to={`/games/${game.id}`}>View Details</Link>
          </article>
        ))}
      </section>
    </>
  );
}

function GameDetails({ games, loading, error, onRetry }) {
  const { id } = useParams();

  if (loading) return <p>Loading game details...</p>;

  if (error) {
    return (
      <>
        <h2>Unable to Load Game Details</h2>
        <p role="alert">{error}</p>
        <RetryButton onRetry={onRetry} />
      </>
    );
  }

  const game = games.find((item) => item.id === id);

  if (!game) {
    return (
      <>
        <h2>Game Not Found</h2>
        <p>The requested game could not be found.</p>
        <Link to="/">Return to Game Catalog</Link>
      </>
    );
  }

  return (
    <>
      <h2>{game.title}</h2>
      <p>Creator: {game.creator}</p>
      <p>Category: {game.category}</p>
      <p>Estimated time: {game.minutes} minutes</p>
      <p>{game.description}</p>
      <Link to="/">Back to Games</Link>
    </>
  );
}

function SessionForm({
  games,
  loading,
  error,
  onRetry,
  onAddSession,
}) {
  const [selectedGame, setSelectedGame] = useState("");
  const [minutes, setMinutes] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [success, setSuccess] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const newErrors = {};
    const duration = Number(minutes);

    if (!selectedGame) {
      newErrors.game = "Please select a game.";
    }

    if (
      minutes.trim() === "" ||
      !Number.isInteger(duration) ||
      duration <= 0
    ) {
      newErrors.minutes =
        "Enter a whole number of minutes greater than zero.";
    }

    const game = games.find((item) => item.id === selectedGame);

    if (selectedGame && !game) {
      newErrors.game = "The selected game could not be found.";
    }

    setFieldErrors(newErrors);
    setSuccess("");

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    onAddSession({
      game,
      minutes: duration,
    });

    setSelectedGame("");
    setMinutes("");
    setFieldErrors({});
    setSuccess("Your planned session was added successfully.");
  }

  if (loading) return <p>Loading games...</p>;

  if (error) {
    return (
      <>
        <h2>Unable to Load Games</h2>
        <p role="alert">{error}</p>
        <RetryButton onRetry={onRetry} />
      </>
    );
  }

  return (
    <>
      <h2>Add a Planned Session</h2>
      <p>Select a game and enter how long you plan to play.</p>

      <form className="session-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="game">Select a game</label>

          <select
            id="game"
            value={selectedGame}
            required
            aria-invalid={Boolean(fieldErrors.game)}
            aria-describedby={fieldErrors.game ? "game-error" : undefined}
            onChange={(event) => {
              setSelectedGame(event.target.value);
              setFieldErrors((current) => ({
                ...current,
                game: "",
              }));
              setSuccess("");
            }}
          >
            <option value="">Choose a game</option>

            {games.map((game) => (
              <option key={game.id} value={game.id}>
                {game.title}
              </option>
            ))}
          </select>

          {fieldErrors.game && (
            <p id="game-error" role="alert">
              {fieldErrors.game}
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="minutes">Planned minutes</label>

          <input
            id="minutes"
            type="number"
            min="1"
            step="1"
            required
            value={minutes}
            aria-invalid={Boolean(fieldErrors.minutes)}
            aria-describedby={
              fieldErrors.minutes ? "minutes-error" : undefined
            }
            onChange={(event) => {
              setMinutes(event.target.value);
              setFieldErrors((current) => ({
                ...current,
                minutes: "",
              }));
              setSuccess("");
            }}
            placeholder="Enter minutes"
          />

          {fieldErrors.minutes && (
            <p id="minutes-error" role="alert">
              {fieldErrors.minutes}
            </p>
          )}
        </div>

        <button type="submit">Add to Plan</button>

        {success && <p role="status">{success}</p>}
      </form>
    </>
  );
}

function PlannedSessions({ sessions, onRemoveSession }) {
  return (
    <>
      <h2>Your Planned Sessions</h2>
      <p>Review and manage your upcoming gaming sessions.</p>

      {sessions.length === 0 ? (
        <p>You haven't added any planned sessions yet.</p>
      ) : (
        <section className="game-list">
          {sessions.map((session) => (
            <article className="game-card" key={session.id}>
              <h3>{session.game.title}</h3>
              <p>Creator: {session.game.creator}</p>
              <p>Category: {session.game.category}</p>
              <p>Planned duration: {session.minutes} minutes</p>

              <button
                type="button"
                className="remove-button"
                onClick={() => onRemoveSession(session.id)}
              >
                Remove Session
              </button>
            </article>
          ))}
        </section>
      )}
    </>
  );
}

function NotFound() {
  return (
    <>
      <h2>Page Not Found</h2>
      <p>The page you are looking for does not exist.</p>
      <Link to="/">Return to Game Catalog</Link>
    </>
  );
}

function AppContent() {
  const [games, setGames] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function fetchGames() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${import.meta.env.BASE_URL}data/games.json`
        );

        if (!response.ok) {
          throw new Error("Failed to load games. Please try again.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("The game data is not in the expected format.");
        }

        if (!ignore) {
          setGames(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.message || "Something went wrong while loading games."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchGames();

    return () => {
      ignore = true;
    };
  }, [retryCount]);

  function retryLoadingGames() {
    setRetryCount((count) => count + 1);
  }

  function addSession(newSession) {
    setSessions((currentSessions) => [
      ...currentSessions,
      {
        ...newSession,
        id: Date.now(),
      },
    ]);
  }

  function removeSession(sessionId) {
    setSessions((currentSessions) =>
      currentSessions.filter((session) => session.id !== sessionId)
    );
  }

  return (
    <>
      <RouteFocus />

      <Layout>
        <Routes>
          <Route
            path="/"
            element={
              <GameCatalog
                games={games}
                loading={loading}
                error={error}
                onRetry={retryLoadingGames}
              />
            }
          />

          <Route
            path="/games/:id"
            element={
              <GameDetails
                games={games}
                loading={loading}
                error={error}
                onRetry={retryLoadingGames}
              />
            }
          />

          <Route
            path="/sessions/new"
            element={
              <SessionForm
                games={games}
                loading={loading}
                error={error}
                onRetry={retryLoadingGames}
                onAddSession={addSession}
              />
            }
          />

          <Route
            path="/sessions"
            element={
              <PlannedSessions
                sessions={sessions}
                onRemoveSession={removeSession}
              />
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </>
  );
}

export default function App() {
  const routerBase =
    import.meta.env.MODE === "test"
      ? "/"
      : import.meta.env.BASE_URL.replace(/\/$/, "");

  return (
    <BrowserRouter basename={routerBase}>
      <AppContent />
    </BrowserRouter>
  );
}
