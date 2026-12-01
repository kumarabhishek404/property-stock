import type {
  AuthResponse,
  CreatePropertyPayload,
  ListingRequest,
  Property,
  UpdatePropertyPayload,
  User,
} from "./types";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:3001/api";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function parseError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    if (typeof data?.message === "string") return data.message;
    if (Array.isArray(data?.message)) return data.message.join(", ");
    if (typeof data?.error === "string") return data.error;
  } catch {
    // ignore JSON parse errors
  }
  return res.statusText || "Request failed";
}

export async function api<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {},
): Promise<T> {
  const { token, headers, ...rest } = options;
  const res = await fetch(`${API_URL}${path.startsWith("/") ? path : `/${path}`}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  if (!res.ok) {
    throw new ApiError(await parseError(res), res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

export function login(email: string, password: string) {
  return api<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function getMe(token: string) {
  return api<User>("/users/me", { token });
}

export function getUsers(token: string) {
  return api<User[]>("/users", { token });
}

export function getAdminProperties(token: string) {
  return api<Property[]>("/properties/admin/all", { token });
}

export function getProperty(id: string, token?: string | null) {
  return api<Property>(`/properties/${id}`, { token });
}

export function createProperty(payload: CreatePropertyPayload, token: string) {
  return api<Property>("/properties", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export function updateProperty(
  id: string,
  payload: UpdatePropertyPayload,
  token: string,
) {
  return api<Property>(`/properties/${id}`, {
    method: "PATCH",
    token,
    body: JSON.stringify(payload),
  });
}

export function deleteProperty(id: string, token: string) {
  return api<{ success?: boolean } | void>(`/properties/${id}`, {
    method: "DELETE",
    token,
  });
}

export function getListingRequests(token: string) {
  return api<ListingRequest[]>("/listing-requests/admin/all", { token });
}

export function approveListingRequest(
  id: string,
  token: string,
  adminNote?: string,
) {
  return api<ListingRequest>(`/listing-requests/${id}/approve`, {
    method: "POST",
    token,
    body: JSON.stringify({ adminNote }),
  });
}

export function rejectListingRequest(
  id: string,
  token: string,
  adminNote?: string,
) {
  return api<ListingRequest>(`/listing-requests/${id}/reject`, {
    method: "POST",
    token,
    body: JSON.stringify({ adminNote }),
  });
}

export async function uploadPropertyImages(
  files: FileList | File[],
  token: string,
): Promise<string[]> {
  const form = new FormData();
  Array.from(files).forEach((file) => form.append("files", file));

  const res = await fetch(`${API_URL}/properties/upload-images`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });

  if (!res.ok) {
    throw new ApiError(await parseError(res), res.status);
  }

  const data = (await res.json()) as { urls?: string[] };
  return data.urls ?? [];
}
