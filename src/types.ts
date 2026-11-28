export type Language = 'en' | 'ar';

export type Emirate = 'Dubai' | 'Abu Dhabi' | 'Sharjah' | 'Ras Al Khaimah';

export type PropertyType = 'Villa' | 'Penthouse' | 'Apartment' | 'Mansion' | 'Townhouse' | 'Commercial';

export type ListingType = 'sale' | 'rent';

export type PropertyStatus = 'available' | 'reserved' | 'rented' | 'sold';

export type TourPreset =
  | 'palm_villa'
  | 'downtown_sky'
  | 'saadiyat_majlis'
  | 'marina_penthouse'
  | 'emirates_estate';

export interface Property {
  id: string;
  titleEn: string;
  titleAr: string;
  emirate: Emirate;
  communityEn: string;
  communityAr: string;
  propertyType: PropertyType;
  listingType: ListingType;
  priceAed: number;
  bedrooms: number;
  bathrooms: number;
  areaSqft: number;
  status: PropertyStatus;
  isPublished: boolean;
  isInvestmentOpportunity: boolean;
  expectedRoiPct?: number;
  appreciation5YrPct?: number;
  goldenVisaEligible?: boolean;
  paymentPlanEn?: string;
  paymentPlanAr?: string;
  descriptionEn?: string;
  descriptionAr?: string;
  imageUrl?: string;
  lat: number;
  lng: number;
  tourPreset: TourPreset;
  ownerRefId?: string;
  assignedStaffId?: string;
  uploadedByAgentName?: string;
  features?: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ClientRequirement {
  id: string;
  clientName: string;
  phone: string;
  email: string;
  purpose: 'buy' | 'rent' | 'invest';
  emirate: Emirate | 'Any';
  propertyType: string;
  budgetAed: number;
  bedrooms?: number;
  preferredLanguage?: Language;
  propertyId?: string;
  notes?: string;
  status: 'new' | 'contacted' | 'viewing_scheduled' | 'closed';
  assignedStaffId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Owner {
  id: string;
  fullName: string;
  nationality?: string;
  phone: string;
  email: string;
  emiratesIdRef?: string;
  bankIbanRef?: string;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Client {
  id: string;
  fullName: string;
  nationality?: string;
  phone: string;
  email: string;
  clientType: 'buyer' | 'tenant' | 'investor';
  budgetAed?: number;
  preferredEmirate?: string;
  assignedStaffId?: string;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RentalContract {
  id: string;
  ejariNumber: string;
  propertyId?: string;
  propertyTitle: string;
  ownerId?: string;
  ownerName: string;
  tenantId?: string;
  tenantName: string;
  annualRentAed: number;
  securityDepositAed?: number;
  chequesCount: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'expiring_soon' | 'renewal_pending' | 'renewed' | 'terminated';
  renewalCount?: number;
  renewalNotes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StaffMember {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  role: 'admin' | 'manager' | 'agent' | 'accountant';
  assignedEmirate?: string;
  reraOrnNumber?: string;
  active: boolean;
  canManageInventory: boolean;
  canManageClientsOwners: boolean;
  canManageContracts: boolean;
  canManageStaff: boolean;
  canManageFinance: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FinancialTransaction {
  id: string;
  type: 'income' | 'expense';
  category: string;
  amountAed: number;
  date: string;
  propertyId?: string;
  propertyTitle?: string;
  referenceNo?: string;
  paymentMethod: 'Bank Transfer' | 'Cheque' | 'Escrow' | 'Card' | 'Cash';
  description?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}
