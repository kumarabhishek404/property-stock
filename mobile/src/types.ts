export type UserRole = 'admin' | 'user';

export type PropertyStatus =
  | 'draft'
  | 'listed'
  | 'fully_funded'
  | 'sold'
  | 'archived';

export type PropertyType =
  | 'residential'
  | 'commercial'
  | 'land'
  | 'industrial';

export type InvestmentStatus = 'pending' | 'active' | 'sold' | 'cancelled';

export type PaymentStatus =
  | 'created'
  | 'pending'
  | 'success'
  | 'failed'
  | 'cancelled';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  isActive?: boolean;
  createdAt?: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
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
  createdAt?: string;
  updatedAt?: string;
}

export interface Investment {
  id: string;
  userId: string;
  propertyId: string;
  amount: string | number;
  ownershipPercent: string | number;
  status: InvestmentStatus;
  paymentId?: string;
  property?: Property;
  createdAt?: string;
  updatedAt?: string;
}

export interface PortfolioSummary {
  holdingsCount: number;
  totalInvested: number;
  expectedAnnualReturn: number;
  investments: Investment[];
}

export interface BuyPaymentResponse {
  paymentId: string;
  orderId: string;
  paymentSessionId: string;
  checkoutUrl?: string;
  amount: number;
  currency: string;
  ownershipPercent: number;
  mockMode: boolean;
  property: {
    id: string;
    title: string;
    totalValue: string | number;
  };
}

export interface PaymentHistoryItem {
  id: string;
  orderId: string;
  status: PaymentStatus;
  amount: string | number;
  propertyId: string;
  type?: string;
  createdAt?: string;
}

export interface PaymentVerifyResponse {
  id: string;
  orderId: string;
  status: PaymentStatus;
  amount: string | number;
  propertyId: string;
  investmentId?: string;
  paymentSessionId?: string;
  mockMode: boolean;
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
