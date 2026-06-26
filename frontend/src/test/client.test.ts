import { apiGet, apiPost, apiDelete } from "../api/client";
import { ApiError } from "../utils/errors";

const mockFetch = vi.fn();
globalThis.fetch = mockFetch;

beforeEach(() => {
  mockFetch.mockReset();
});

describe("apiGet", () => {
  it("hace GET y devuelve JSON", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve([{ id: 1, nombre: "test" }]),
    });

    const data = await apiGet("/presupuestos");
    expect(data).toEqual([{ id: 1, nombre: "test" }]);
    expect(mockFetch).toHaveBeenCalledWith("/api/presupuestos");
  });

  it("lanza ApiError si la respuesta no es ok", async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 400,
      statusText: "Bad Request",
      json: () => Promise.resolve({ error: "Error de validacion" }),
    });

    await expect(apiGet("/presupuestos")).rejects.toThrow(ApiError);
  });
});

describe("apiPost", () => {
  it("hace POST con body JSON", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ id: 1 }),
    });

    const data = await apiPost("/presupuestos", { clienteId: 1 });
    expect(mockFetch).toHaveBeenCalledWith(
      "/api/presupuestos",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clienteId: 1 }),
      }),
    );
    expect(data).toEqual({ id: 1 });
  });

  it("hace POST sin body cuando no se pasa data", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ id: 1 }),
    });

    await apiPost("/presupuestos/1/duplicar");
    expect(mockFetch).toHaveBeenCalledWith(
      "/api/presupuestos/1/duplicar",
      expect.objectContaining({ method: "POST" }),
    );
  });
});

describe("apiDelete", () => {
  it("hace DELETE", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
    });

    await apiDelete("/presupuestos/1");
    expect(mockFetch).toHaveBeenCalledWith(
      "/api/presupuestos/1",
      expect.objectContaining({ method: "DELETE" }),
    );
  });
});

describe("handleError", () => {
  it("incluye mensaje del body en ApiError", async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 400,
      statusText: "Bad Request",
      json: () => Promise.resolve({ error: "Cliente invalido" }),
    });

    try {
      await apiGet("/presupuestos");
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(ApiError);
      expect((e as ApiError).message).toMatch(/Cliente invalido/);
    }
  });

  it("incluye status code si no hay body", async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
      json: () => Promise.reject(new Error("not json")),
    });

    try {
      await apiGet("/error");
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(ApiError);
      expect((e as ApiError).status).toBe(500);
    }
  });
});
