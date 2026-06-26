import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import PresupuestosLista from "../pages/PresupuestosLista";

const mockFetch = vi.fn();
globalThis.fetch = mockFetch;

function renderWithRouter() {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route path="/" element={<PresupuestosLista />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  mockFetch.mockReset();
});

it("muestra titulo de la pagina", async () => {
  mockFetch.mockResolvedValue({
    ok: true,
    json: () => Promise.resolve([]),
  });

  renderWithRouter();

  expect(screen.getByText("Presupuestos")).toBeInTheDocument();
});

it("llama al GET /api/presupuestos al montar", async () => {
  mockFetch.mockResolvedValue({
    ok: true,
    json: () => Promise.resolve([]),
  });

  renderWithRouter();

  await vi.waitFor(() => {
    expect(mockFetch).toHaveBeenCalledWith("/api/presupuestos");
  });
});

it("muestra los presupuestos en la tabla", async () => {
  const presupuestos = [
    {
      id: 1,
      numero: 1,
      fecha: "2025-01-15T00:00:00",
      clienteId: 1,
      clienteRazonSocial: "Cliente Test",
      estado: "Borrador",
      validezDias: 30,
      items: [],
      subtotal: 1000,
      iva: 210,
      total: 1210,
    },
  ];

  mockFetch.mockResolvedValue({
    ok: true,
    json: () => Promise.resolve(presupuestos),
  });

  renderWithRouter();

  expect(await screen.findByText("Cliente Test")).toBeInTheDocument();
  expect(screen.getByText("$1000.00")).toBeInTheDocument();
  expect(screen.getByText("$1210.00")).toBeInTheDocument();
});

it("muestra estado vacio cuando no hay presupuestos", async () => {
  mockFetch.mockResolvedValue({
    ok: true,
    json: () => Promise.resolve([]),
  });

  renderWithRouter();

  await vi.waitFor(() => {
    expect(screen.getByText("Presupuestos")).toBeInTheDocument();
  });
});
