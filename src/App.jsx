
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Link,
  Routes,
  Route,
  useParams,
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

      <main>{children}</main>
    </>
  );
}

function GameCatalog({ games, loading, error }) {
  if (loading) return <p>Loading games...</p>;
  if (error) return <p role="alert">{error}</p>;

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

function GameDetails({ games, loading, error }) {
  const { id } = useParams();

  if (loading) return <p>Loading game details...</p>;
  if (error) return <p role="alert">{error}</p>;

  const game = games.find((item) => item.id === id);

  if (!game) {
    return (
      <>
        <h2>Game Not Found</h2>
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

function SessionForm({ games, loading, error, onAddSession }) {
  const [selectedGame, setSelectedGame] = useState("");
  const [minutes, setMinutes] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    setSuccess("");

    if (!selectedGame) {
      setFormError("Please select a game.");
      return;
    }

    const duration = Number(minutes);

    if (!Number.isInteger(duration) || duration <= 0) {
      setFormError(
        "Please enter a valid number of minutes greater than zero."
      );
      return;
    }

    const game = games.find((item) => item.id === selectedGame);

    if (!game) {
      setFormError("The selected game could not be found.");
      return;
    }

    onAddSession({
      game,
      minutes: duration,
    });

    setSelectedGame("");
    setMinutes("");
    setSuccess("Your planned session was added successfully.");
  }

  if (loading) return <p>Loading games...</p>;
  if (error) return <p role="alert">{error}</p>;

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
            onChange={(event) => setSelectedGame(event.target.value)}
          >
            <option value="">Choose a game</option>

            {games.map((game) => (
              <option key={game.id} value={game.id}>
                {game.title}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="minutes">Planned minutes</label>

          <input
            id="minutes"
            type="number"
            min="1"
            step="1"
            value={minutes}
            onChange={(event) => setMinutes(event.target.value)}
            placeholder="Enter minutes"
          />
        </div>

        <button type="submit">Add to Plan</button>

        {formError && <p role="alert">{formError}</p>}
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

function AppContent() {
  const [games, setGames] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchGames() {
      try {
        const response = await fetch(
          `${import.meta.env.BASE_URL}data/games.json`
        );

        if (!response.ok) {
          throw new Error("Failed to load games.");
        }

        const data = await response.json();
        setGames(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchGames();
  }, []);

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
    <Layout>
      <Routes>
        <Route
          path="/"
          element={
            <GameCatalog
              games={games}
              loading={loading}
              error={error}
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

        <Route
          path="*"
          element={
            <>
              <h2>Page Not Found</h2>
              <Link to="/">Return to Game Catalog</Link>
            </>
          }
        />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
