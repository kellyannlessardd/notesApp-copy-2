import { test, vi, expect } from "vitest";
import notesService from "../services/notesService";
import App from "../App";
import { renderWithStore } from "./renderWithStore";
import userEvent from "@testing-library/user-event";

vi.mock("../services/notesService", () => ({
  default: {
    getAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

const htmlNote = {
  id: 1,
  content: "Learn HTML",
  important: false,
  category: "HTML",
  completed: false,
};

const jsNote = {
  id: 2,
  content: "Learn JavaScript",
  important: true,
  category: "JavaScript",
  completed: false,
};

test("charge les notes du service dans le store", async () => {
  vi.mocked(notesService.getAll).mockResolvedValue([
    htmlNote,
    jsNote,
  ]);

  const { findByText } = renderWithStore(<App />);

  expect(await findByText("Learn HTML")).toBeInTheDocument();
  expect(await findByText("Learn JavaScript")).toBeInTheDocument();
});

test("affiche un message si aucune note existe", async () => {
  vi.mocked(notesService.getAll).mockResolvedValue([]);

  const { findByText } = renderWithStore(<App />);

  expect(
    await findByText(
      "Aucune note pour le moment. Ajoutez votre première idée ci-dessus."
    )
  ).toBeInTheDocument();
});

test("affiche une erreur si le chargement échoue", async () => {
  vi.mocked(notesService.getAll).mockRejectedValue(
    new Error("Network error")
  );

  const { findByText } = renderWithStore(<App />);

  expect(
    await findByText("Impossible de charger les notes.")
  ).toBeInTheDocument();
});

test("désactive le bouton Enregistrer si le champ est vide", () => {
  vi.mocked(notesService.getAll).mockResolvedValue([]);

  const { getByRole } = renderWithStore(<App />);

  expect(
    getByRole("button", { name: "Enregistrer" })
  ).toBeDisabled();
});

test("crée une note avec le service", async () => {
  const user = userEvent.setup();

  vi.mocked(notesService.getAll).mockResolvedValue([]);

  const createdNote = {
    id: 3,
    content: "Préparer le projet",
    important: false,
    category: "WORK",
    completed: false,
  };

  vi.mocked(notesService.create).mockResolvedValue(createdNote);

  const { getByLabelText, getAllByRole, getByRole, findByText } =
    renderWithStore(<App />);

  await user.type(
    getByLabelText("Ajouter une note"),
    "Préparer le projet"
  );

  await user.selectOptions(getAllByRole("combobox")[0], "WORK");

  await user.click(getByRole("button", { name: "Enregistrer" }));

  expect(notesService.create).toHaveBeenCalled();

  expect(await findByText("Préparer le projet")).toBeInTheDocument();
});

test("affiche seulement les notes importantes", async () => {
  const user = userEvent.setup();

  vi.mocked(notesService.getAll).mockResolvedValue([
    htmlNote,
    jsNote,
  ]);

  const { findByText, queryByText, getByRole } =
    renderWithStore(<App />);

  await findByText("Learn HTML");
  await findByText("Learn JavaScript");

  await user.click(
    getByRole("button", { name: "Voir les importantes" })
  );

  expect(queryByText("Learn HTML")).not.toBeInTheDocument();
  expect(queryByText("Learn JavaScript")).toBeInTheDocument();
});

test("filtre les notes par catégorie", async () => {
  const user = userEvent.setup();

  vi.mocked(notesService.getAll).mockResolvedValue([
    {
      id: 4,
      content: "Finish assignment",
      important: false,
      category: "WORK",
      completed: false,
    },
    {
      id: 5,
      content: "Study for exam",
      important: false,
      category: "SCHOOL",
      completed: false,
    },
  ]);

  const { findByText, queryByText, getByLabelText } =
    renderWithStore(<App />);

  await findByText("Finish assignment");
  await findByText("Study for exam");

  await user.selectOptions(
    getByLabelText("Filtrer par catégorie :"),
    "WORK"
  );

  expect(queryByText("Finish assignment")).toBeInTheDocument();
  expect(queryByText("Study for exam")).not.toBeInTheDocument();
});

test("met à jour le compteur de caractères", async () => {
  const user = userEvent.setup();

  vi.mocked(notesService.getAll).mockResolvedValue([]);

  const { getByLabelText, getByText } = renderWithStore(<App />);

  const input = getByLabelText("Ajouter une note");

  await user.type(input, "Hey");

  expect(getByText("3/100 caractères")).toBeInTheDocument();
});



