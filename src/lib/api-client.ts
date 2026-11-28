import type { ApiFieldError, ApiResponse } from "@/lib/types";

let accessToken: string | null = null;
let accessTokenRevision = 0;
let refreshPromise: Promise<string> | null = null;
const accessTokenStorageKey = "gridline:access-token";

function storedAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(accessTokenStorageKey);
  } catch {
    return null;
  }
}

function persistAccessToken(token: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      window.sessionStorage.setItem(accessTokenStorageKey, token);
    } else {
      window.sessionStorage.removeItem(accessTokenStorageKey);
    }
  } catch {
    // Private browsing can disable storage; the cookie refresh flow still works.
  }
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly errors: ApiFieldError[] = [],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function setAccessToken(token: string | null) {
  accessToken = token;
  persistAccessToken(token);
  accessTokenRevision += 1;
  refreshPromise = null;
}

function setRefreshedAccessToken(token: string | null) {
  accessToken = token;
  persistAccessToken(token);
  accessTokenRevision += 1;
}

function notifySessionExpired() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("gridline:session-expired"));
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function readPayload(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch (error) {
    if (error instanceof SyntaxError) {
      return null;
    }
    throw error;
  }
}

function getApiError(payload: unknown, status: number) {
  const message =
    isRecord(payload) && typeof payload.message === "string"
      ? payload.message
      : `Request failed (${status}).`;
  const errors =
    isRecord(payload) && Array.isArray(payload.errors)
      ? payload.errors.filter(
          (error): error is ApiFieldError =>
            isRecord(error) &&
            typeof error.field === "string" &&
            typeof error.message === "string",
        )
      : [];

  return new ApiError(message, status, errors);
}

function getResponseData<T>(payload: unknown, status: number): T {
  if (
    !isRecord(payload) ||
    payload.success !== true ||
    typeof payload.message !== "string" ||
    !("data" in payload)
  ) {
    throw new ApiError("The server returned an invalid response.", status);
  }

  return (payload as ApiResponse<T>).data;
}

async function refreshAccessTokenRequest(): Promise<string> {
  const revision = accessTokenRevision;
  const response = await fetch("/api/v1/auth/refresh-token", {
    method: "POST",
    credentials: "include",
  });
  const payload = await readPayload(response);

  if (!response.ok) {
    const requestIsCurrent = revision === accessTokenRevision;
    if (requestIsCurrent) {
      setRefreshedAccessToken(null);
    }
    if (
      requestIsCurrent &&
      (response.status === 401 || response.status === 403)
    ) {
      notifySessionExpired();
    }
    throw getApiError(payload, response.status);
  }

  const data = getResponseData<{ accessToken: string }>(
    payload,
    response.status,
  );
  if (typeof data.accessToken !== "string" || data.accessToken.length === 0) {
    throw new ApiError(
      "The server returned an invalid refresh response.",
      response.status,
    );
  }
  if (revision !== accessTokenRevision) {
    throw new ApiError("The session changed while refreshing.", 401);
  }

  setRefreshedAccessToken(data.accessToken);
  return data.accessToken;
}

export function refreshAccessToken(): Promise<string> {
  if (refreshPromise) {
    return refreshPromise;
  }

  const request = refreshAccessTokenRequest();
  refreshPromise = request;
  const clearRefreshPromise = () => {
    if (refreshPromise === request) {
      refreshPromise = null;
    }
  };
  request.then(clearRefreshPromise, clearRefreshPromise);
  return request;
}

export type ApiRequestOptions = {
  authenticated?: boolean;
  retryOnUnauthorized?: boolean;
  signal?: AbortSignal;
  headers?: HeadersInit;
};

export async function apiRequest<T>(
  method: "GET" | "POST" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
  options: ApiRequestOptions = {},
): Promise<T> {
  const authenticated = options.authenticated ?? true;
  const retryOnUnauthorized = options.retryOnUnauthorized ?? true;

  if (authenticated && !accessToken) {
    accessToken = storedAccessToken();
  }
  if (authenticated && !accessToken) {
    await refreshAccessToken();
  }

  const send = (token: string | null) => {
    const headers = new Headers(options.headers);
    if (body !== undefined) {
      headers.set("Content-Type", "application/json");
    }
    if (authenticated && token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    return fetch(path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: "include",
      signal: options.signal,
    });
  };

  let response = await send(accessToken);
  if (response.status === 401 && authenticated && retryOnUnauthorized) {
    const token = await refreshAccessToken();
    const revision = accessTokenRevision;
    response = await send(token);
    if (response.status === 401 && revision === accessTokenRevision) {
      setAccessToken(null);
      notifySessionExpired();
    }
  }

  const payload = await readPayload(response);
  if (!response.ok) {
    throw getApiError(payload, response.status);
  }
  if (response.status === 204) {
    return undefined as T;
  }

  return getResponseData<T>(payload, response.status);
}

export function apiGet<T>(path: string, options?: ApiRequestOptions) {
  return apiRequest<T>("GET", path, undefined, options);
}

export function apiPost<T>(
  path: string,
  body?: unknown,
  options?: ApiRequestOptions,
) {
  return apiRequest<T>("POST", path, body, options);
}

export function apiPatch<T>(
  path: string,
  body?: unknown,
  options?: ApiRequestOptions,
) {
  return apiRequest<T>("PATCH", path, body, options);
}

export function apiDelete<T>(path: string, options?: ApiRequestOptions) {
  return apiRequest<T>("DELETE", path, undefined, options);
}
