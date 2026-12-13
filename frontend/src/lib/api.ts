let token = '';
export function setToken(value: string) {
  token = value;
}
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code: string,
  ) {
    super(message);
  }
}
export async function api<T>(
  path: string,
  method = 'GET',
  body?: unknown,
  headers: Record<string, string> = {},
): Promise<T> {
  let slow = false;
  const controller = new AbortController();
  const wake = setTimeout(() => {
    slow = true;
    window.dispatchEvent(new CustomEvent('api:slow', { detail: 1 }));
  }, 5000);
  const timeout = setTimeout(() => controller.abort(), 75000);
  try {
    const response = await fetch(
      `${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}${path}`,
      {
        method,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...headers,
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      },
    );
    if (response.status === 204) return undefined as T;
    const data = await response.json();
    if (!response.ok) {
      if (response.status === 401 && !path.startsWith('/auth/')) {
        setToken('');
        window.dispatchEvent(new Event('api:expired'));
      }
      throw new ApiError(
        data.error?.message || 'Unable to complete this request. Please try again.',
        response.status,
        data.error?.code || 'UNKNOWN',
      );
    }
    return data;
  } catch (error) {
    const failure =
      error instanceof ApiError
        ? error
        : new ApiError(
            'We could not reach the server. Check your connection and try again in a minute.',
            0,
            'NETWORK',
          );
    window.dispatchEvent(new CustomEvent('api:error', { detail: failure.message }));
    throw failure;
  } finally {
    clearTimeout(wake);
    clearTimeout(timeout);
    if (slow) window.dispatchEvent(new CustomEvent('api:slow', { detail: -1 }));
  }
}
