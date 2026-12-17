import { getApiBaseUrl } from "./api-base";
import type {
  AdminAnalytics,
  AdminDashboard,
  AuthResponse,
  ContactRequest,
  CreatePropertyPayload,
  Lead,
  ListingRequest,
  Property,
  UpdatePropertyPayload,
  User,
} from "./types";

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
  const res = await fetch(`${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`, {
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

export function getAdminDashboard(token: string) {
  return api<AdminDashboard>("/admin/dashboard", { token });
}

export function getAdminAnalytics(token: string, rangeDays = 90) {
  return api<AdminAnalytics>(`/admin/analytics?range=${rangeDays}`, { token });
}

export function getContacts(token: string) {
  return api<ContactRequest[]>("/admin/contacts", { token });
}

export function updateContact(
  id: string,
  payload: Partial<ContactRequest>,
  token: string,
) {
  return api<ContactRequest>(`/admin/contacts/${id}`, {
    method: "PATCH",
    token,
    body: JSON.stringify(payload),
  });
}

export function convertContactToLead(id: string, token: string) {
  return api<{ contact: ContactRequest; lead: Lead }>(
    `/admin/contacts/${id}/convert-lead`,
    { method: "POST", token, body: JSON.stringify({}) },
  );
}

export function getLeads(token: string) {
  return api<Lead[]>("/admin/leads", { token });
}

export function createLead(
  payload: {
    name: string;
    phone: string;
    email?: string;
    enquiryType: string;
    source?: string;
    location?: string;
    notes?: string;
  },
  token: string,
) {
  return api<Lead>("/admin/leads", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export function updateLead(
  id: string,
  payload: Partial<Lead>,
  token: string,
) {
  return api<Lead>(`/admin/leads/${id}`, {
    method: "PATCH",
    token,
    body: JSON.stringify(payload),
  });
}

export async function uploadPropertyImages(
  files: FileList | File[],
  token: string,
): Promise<string[]> {
  const form = new FormData();
  Array.from(files).forEach((file) => form.append("files", file));

  const res = await fetch(`${getApiBaseUrl()}/properties/upload-images`, {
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
