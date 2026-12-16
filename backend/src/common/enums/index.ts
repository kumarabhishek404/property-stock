export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
}

export enum PropertyStatus {
  DRAFT = 'draft',
  LISTED = 'listed',
  FULLY_FUNDED = 'fully_funded',
  SOLD = 'sold',
  ARCHIVED = 'archived',
}

export enum PropertyType {
  RESIDENTIAL = 'residential',
  COMMERCIAL = 'commercial',
  LAND = 'land',
  INDUSTRIAL = 'industrial',
}

export enum InvestmentStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
  SOLD = 'sold',
  CANCELLED = 'cancelled',
}

export enum TransactionType {
  BUY = 'buy',
  SELL = 'sell',
}

export enum PaymentStatus {
  CREATED = 'created',
  PENDING = 'pending',
  SUCCESS = 'success',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

export enum ListingRequestStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

/** Website/media library categories for land & plot imagery */
export enum MediaAssetCategory {
  HERO = 'hero',
  GALLERY = 'gallery',
  FARMLAND = 'farmland',
  PLOT = 'plot',
  LANDSCAPE = 'landscape',
}
