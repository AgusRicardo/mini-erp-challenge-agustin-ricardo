export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function handleError(res: Response, method: string, path: string): Promise<never> {
  const data = await res.json().catch(() => ({}));
  const msg = data.error ?? `Error ${res.status}`;
  console.error(`[API] ${method} ${path} → ${res.status}: ${msg}`);
  throw new ApiError(res.status, msg);
}
