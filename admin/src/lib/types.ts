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
  listingType?: string;
  featured?: boolean;
  visibility?: Record<string, boolean>;
  listedById?: string;
  listedBy?: User;
  createdAt: string;
  updatedAt: string;
}

export type ContactStatus =
  | "new"
  | "open"
  | "in_progress"
  | "waiting"
  | "resolved"
  | "closed";

export interface ContactRequest {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  subject?: string;
  message: string;
  category: string;
  status: ContactStatus;
  assignedToId?: string;
  internalNotes?: string;
  leadId?: string;
  createdAt: string;
  updatedAt: string;
}

export type LeadStatus =
  | "new"
  | "contact_pending"
  | "contacted"
  | "interested"
  | "site_visit"
  | "negotiation"
  | "converted"
  | "not_interested"
  | "lost"
  | "closed";

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email?: string;
  enquiryType: string;
  source?: string;
  propertyId?: string;
  location?: string;
  assignedToId?: string;
  priority: "low" | "medium" | "high";
  status: LeadStatus;
  notes?: string;
  nextFollowUpAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type AnalyticsNamedCount = {
  key: string;
  label: string;
  count: number;
  value?: number;
};

export interface AdminAnalytics {
  rangeDays: number;
  generatedAt: string;
  summary: {
    totalProperties: number;
    activeListings: number;
    draftProperties: number;
    soldProperties: number;
    featuredCount: number;
    inventoryValue: number;
    totalUsers: number;
    usersInRange: number;
    totalLeads: number;
    openLeads: number;
    leadsInRange: number;
    leadConversionRate: number;
    totalContacts: number;
    openContacts: number;
    contactsInRange: number;
    newEnquiriesToday: number;
    pendingListingRequests: number;
    listingsInRange: number;
    inventoryAddedInRange: number;
  };
  charts: {
    listingsByMonth: Array<{
      key: string;
      label: string;
      listings: number;
      value: number;
      leads: number;
      contacts: number;
    }>;
    propertiesByStatus: AnalyticsNamedCount[];
    propertiesByType: AnalyticsNamedCount[];
    propertiesByListingType: AnalyticsNamedCount[];
    cities: AnalyticsNamedCount[];
    usersByRole: AnalyticsNamedCount[];
    leadsByStatus: AnalyticsNamedCount[];
    leadsByEnquiryType: AnalyticsNamedCount[];
    contactsByStatus: AnalyticsNamedCount[];
    contactsByCategory: AnalyticsNamedCount[];
    listingRequestsByStatus: AnalyticsNamedCount[];
  };
  tables: {
    topCities: AnalyticsNamedCount[];
    topProperties: Array<{
      id: string;
      title: string;
      city: string;
      type: string;
      status: string;
      listingType: string;
      totalValue: number;
      createdAt: string;
    }>;
    recentLeads: Array<{
      id: string;
      name: string;
      phone: string;
      enquiryType: string;
      status: string;
      priority: string;
      source: string;
      createdAt: string;
    }>;
    recentContacts: Array<{
      id: string;
      name: string;
      mobile: string;
      category: string;
      status: string;
      createdAt: string;
    }>;
    pendingRequests: Array<{
      id: string;
      title: string;
      city: string;
      status: string;
      createdAt: string;
    }>;
  };
}

export interface AdminDashboard {
  stats: {
    totalProperties: number;
    activeListings: number;
    draftProperties: number;
    soldProperties: number;
    pendingApprovals: number;
    pendingListingRequests: number;
    totalUsers: number;
    newEnquiriesToday: number;
    openSupportTickets: number;
    openLeads: number;
    listingsThisMonth: number;
    inventoryValue: number;
    activeAssociates: number;
    activePmsCustomers: number;
    activePssSubscriptions: number;
    constructionRequests: number;
    legalEnquiries: number;
    monthlyRevenue: number;
  };
  pendingActions: Array<{
    id: string;
    label: string;
    href: string;
    severity: "high" | "medium" | "low";
  }>;
  activity: {
    recentProperties: Array<{
      id: string;
      title: string;
      city: string;
      status: string;
      createdAt: string;
    }>;
    recentUsers: Array<{
      id: string;
      name: string;
      email: string;
      role: string;
      createdAt: string;
    }>;
    pendingRequests: Array<{
      id: string;
      title: string;
      city: string;
      status: string;
      createdAt: string;
    }>;
  };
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
  listingType?: string;
  featured?: boolean;
  visibility?: Record<string, boolean>;
}

export type UpdatePropertyPayload = Partial<CreatePropertyPayload>;
