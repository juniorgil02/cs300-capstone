
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { expect, test, vi, beforeEach, afterEach } from "vitest";
import App from "./App.jsx";

const games = [
  {
    id: "games-01",
    title: "Garden Tiles",
    creator: "Mina Workshop",
    category: "Puzzle",
    minutes: 30,
    description: "A relaxing tile puzzle game.",
  },
  {
    id: "games-02",
    title: "River Routes",
    creator: "Leo Workshop",
    category: "Strategy",
    minutes: 60,
    description: "Plan routes along a river.",
  },
  {
    id: "games-03",
    title: "Quiet Quest",
    creator: "Ira Workshop",
    category: "Cooperative",
    minutes: 45,
    description: "A cooperative adventure.",
  },
  {
    id: "games-04",
    title: "City Builder Practice",
    creator: "Nora Workshop",
    category: "Strategy",
    minutes: 60,
    description: "Build and manage a city.",
  },
  {
    id: "games-05",
    title: "Trail Match",
    creator: "Ari Workshop",
    category: "Puzzle",
    minutes: 20,
    description: "Match items along a trail.",
  },
  {
    id: "games-06",
    title: "Paper Journey",
    creator: "Sam Workshop",
    category: "Cooperative",
    minutes: 45,
    description: "Explore a paper world.",
  },
  {
    id: "games-07",
    title: "Night Market Practice",
    creator: "Jules Workshop",
    category: "Strategy",
    minutes: 30,
    description: "Manage a night market.",
  },
  {
    id: "games-08",
    title: "Cloud Cards",
    creator: "Ren Workshop",
    category: "Puzzle",
    minutes: 15,
    description: "Play a cloud-themed card game.",
  },
];

function mockSuccessfulFetch() {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => games,
    })
  );
}

beforeEach(() => {
  window.history.pushState({}, "", "/");
  mockSuccessfulFetch();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("displays all eight games in the catalog", async () => {
  render(<App />);

  expect(
    await screen.findByRole("heading", { name: "Browse Games" })
  ).toBeInTheDocument();

  expect(screen.getByText("Garden Tiles")).toBeInTheDocument();
  expect(screen.getByText("River Routes")).toBeInTheDocument();
  expect(screen.getByText("Quiet Quest")).toBeInTheDocument();
  expect(screen.getByText("City Builder Practice")).toBeInTheDocument();
  expect(screen.getByText("Trail Match")).toBeInTheDocument();
  expect(screen.getByText("Paper Journey")).toBeInTheDocument();
  expect(screen.getByText("Night Market Practice")).toBeInTheDocument();
  expect(screen.getByText("Cloud Cards")).toBeInTheDocument();
});

test("displays the correct game details", async () => {
  window.history.pushState({}, "", "/games/games-01");

  render(<App />);

  expect(
    await screen.findByRole("heading", { name: "Garden Tiles" })
  ).toBeInTheDocument();

  expect(screen.getByText("Creator: Mina Workshop")).toBeInTheDocument();
  expect(screen.getByText("Category: Puzzle")).toBeInTheDocument();
  expect(screen.getByText("Estimated time: 30 minutes")).toBeInTheDocument();
});

test("shows Game Not Found for an invalid game ID", async () => {
  window.history.pushState({}, "", "/games/invalid-id");

  render(<App />);

  expect(
    await screen.findByRole("heading", { name: "Game Not Found" })
  ).toBeInTheDocument();

  expect(
    screen.getByRole("link", { name: "Return to Game Catalog" })
  ).toBeInTheDocument();
});

test("shows validation errors when the form is submitted empty", async () => {
  window.history.pushState({}, "", "/sessions/new");

  render(<App />);

  await screen.findByRole("heading", {
    name: "Add a Planned Session",
  });

  fireEvent.click(screen.getByRole("button", { name: "Add to Plan" }));

  expect(screen.getByText("Please select a game.")).toBeInTheDocument();

  expect(
    screen.getByText("Enter a whole number of minutes greater than zero.")
  ).toBeInTheDocument();
});

test("rejects zero as a planned session duration", async () => {
  window.history.pushState({}, "", "/sessions/new");

  render(<App />);

  await screen.findByRole("heading", {
    name: "Add a Planned Session",
  });

  fireEvent.change(screen.getByLabelText("Select a game"), {
    target: { value: "games-01" },
  });

  fireEvent.change(screen.getByLabelText("Planned minutes"), {
    target: { value: "0" },
  });

  fireEvent.click(screen.getByRole("button", { name: "Add to Plan" }));

  expect(
    screen.getByText("Enter a whole number of minutes greater than zero.")
  ).toBeInTheDocument();
});

test("adds a valid planned session", async () => {
  window.history.pushState({}, "", "/sessions/new");

  render(<App />);

  await screen.findByRole("heading", {
    name: "Add a Planned Session",
  });

  fireEvent.change(screen.getByLabelText("Select a game"), {
    target: { value: "games-01" },
  });

  fireEvent.change(screen.getByLabelText("Planned minutes"), {
    target: { value: "45" },
  });

  fireEvent.click(screen.getByRole("button", { name: "Add to Plan" }));

  expect(
    await screen.findByRole("status")
  ).toHaveTextContent("Your planned session was added successfully.");

  fireEvent.click(screen.getByRole("link", { name: "Planned Sessions" }));

  expect(
    await screen.findByRole("heading", { name: "Your Planned Sessions" })
  ).toBeInTheDocument();

  expect(screen.getByText("Garden Tiles")).toBeInTheDocument();
  expect(screen.getByText("Planned duration: 45 minutes")).toBeInTheDocument();
});

test("removes a planned session", async () => {
  window.history.pushState({}, "", "/sessions/new");

  render(<App />);

  await screen.findByRole("heading", {
    name: "Add a Planned Session",
  });

  fireEvent.change(screen.getByLabelText("Select a game"), {
    target: { value: "games-01" },
  });

  fireEvent.change(screen.getByLabelText("Planned minutes"), {
    target: { value: "45" },
  });

  fireEvent.click(screen.getByRole("button", { name: "Add to Plan" }));

  await screen.findByRole("status");

  fireEvent.click(screen.getByRole("link", { name: "Planned Sessions" }));

  await screen.findByText("Garden Tiles");

  fireEvent.click(screen.getByRole("button", { name: "Remove Session" }));

  expect(
    await screen.findByText("You haven't added any planned sessions yet.")
  ).toBeInTheDocument();
});

test("shows the not-found page for an unknown route", async () => {
  window.history.pushState({}, "", "/unknown-page");

  render(<App />);

  expect(
    await screen.findByRole("heading", { name: "Page Not Found" })
  ).toBeInTheDocument();
});

test("shows a retry button when game data fails to load", async () => {
  const fetchMock = vi
    .fn()
    .mockRejectedValueOnce(new Error("Network unavailable"))
    .mockResolvedValueOnce({
      ok: true,
      json: async () => games,
    });

  vi.stubGlobal("fetch", fetchMock);

  render(<App />);

  expect(
    await screen.findByText("Network unavailable")
  ).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Retry" }));

  expect(
    await screen.findByRole("heading", { name: "Browse Games" })
  ).toBeInTheDocument();

  expect(fetchMock).toHaveBeenCalledTimes(2);
});
