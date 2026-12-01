export type UserRole = "admin" | "user";

export type PropertyType =
  | "residential"
  | "commercial"
  | "land"
  | "industrial";

export type PropertyStatus =
  | "draft"
  | "listed"
  | "fully_funded"
  | "sold"
  | "archived";

export type ListingRequestStatus = "pending" | "approved" | "rejected";

export interface ListingRequest {
  id: string;
  requestedById: string;
  requestedBy?: User;
  title: string;
  description: string;
  type: PropertyType;
  city: string;
  state: string;
  address: string;
  pincode?: string;
  totalValue: string | number;
  minInvestment: string | number;
  expectedReturnPercent: string | number;
  images?: string[];
  areaSqft?: string | number;
  bedrooms?: number;
  bathrooms?: number;
  amenities?: string[];
  status: ListingRequestStatus;
  adminNote?: string;
  propertyId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  name: string;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

export interface Property {
  id: string;
  title: string;
  description: string;
  type: PropertyType;
  city: string;
  state: string;
  address: string;
  pincode?: string;
  totalValue: string | number;
  minInvestment: string | number;
  availableValue: string | number;
  expectedReturnPercent: string | number;
  images?: string[];
  areaSqft?: string | number;
  bedrooms?: number;
  bathrooms?: number;
  amenities?: string[];
  status: PropertyStatus;
  listedById?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePropertyPayload {
  title: string;
  description: string;
  type: PropertyType;
  city: string;
  state: string;
  address: string;
  pincode?: string;
  totalValue: number;
  minInvestment?: number;
  expectedReturnPercent?: number;
  images?: string[];
  areaSqft?: number;
  bedrooms?: number;
  bathrooms?: number;
  amenities?: string[];
  status?: PropertyStatus;
}

export type UpdatePropertyPayload = Partial<
  Omit<CreatePropertyPayload, "totalValue">
>;
