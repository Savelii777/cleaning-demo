export type PropertyType = 'residential' | 'commercial';
export type SubscriptionType = 'monthly' | 'yearly';
export type VisitType = 'regular' | 'deep';
export type BookingStatus = 'scheduled' | 'completed' | 'cancelled' | 'no-show';
export type PaymentStatus = 'pending' | 'success' | 'failed';

export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  createdAt: Date;
  contractSigned: boolean;
  contractSignedAt?: Date;
}

export interface Address {
  id: string;
  userId: string;
  name: string;
  address: string;
  floor?: string;
  entrance?: string;
  intercom?: string;
  comment?: string;
}

export interface Subscription {
  id: string;
  userId: string;
  propertyType: PropertyType;
  subscriptionType: SubscriptionType;
  area: number;
  additionalServices: string[];
  basePrice: number;
  totalPrice: number;
  startDate: Date;
  nextBillingDate: Date;
  status: 'active' | 'paused' | 'cancelled';
  firstPaymentDate: Date;
}

export interface VisitBalance {
  userId: string;
  subscriptionId: string;
  regular: {
    base: number;
    additional: { count: number; expiresAt: Date }[];
  };
  deep: {
    base: number;
    additional: { count: number; expiresAt: Date }[];
  };
  periodStart: Date;
  periodEnd: Date;
}

export interface Booking {
  id: string;
  userId: string;
  subscriptionId: string;
  addressId: string;
  visitType: VisitType;
  date: Date;
  timeSlot: string;
  comment?: string;
  status: BookingStatus;
  staffName?: string;
  rating?: number;
  reviewComment?: string;
  isFromBase: boolean;
}

export interface AdditionalVisitPurchase {
  id: string;
  userId: string;
  visitType: VisitType;
  quantity: number;
  pricePerVisit: number;
  totalPrice: number;
  purchaseDate: Date;
  expiresAt: Date;
  remaining: number;
}

export interface Payment {
  id: string;
  userId: string;
  subscriptionId?: string;
  additionalVisitPurchaseId?: string;
  amount: number;
  status: PaymentStatus;
  paymentDate: Date;
  description: string;
  receiptUrl?: string;
}

export interface PriceSettings {
  residential: {
    pricePerSqm: number;
    coefficient: number;
  };
  commercial: {
    pricePerSqm: number;
    coefficient: number;
  };
  yearlyDiscount: number; // 0.20 for 20%
  additionalServices: {
    name: string;
    price: number;
  }[];
  additionalVisits: {
    regular: number;
    deep: number;
  };
}

export interface CalculatorResult {
  area: number;
  propertyType: PropertyType;
  subscriptionType: SubscriptionType;
  selectedServices: string[];
  basePrice: number;
  servicesPrice: number;
  monthlyPrice: number;
  yearlyPrice: number;
  breakdown: {
    baseCalculation: string;
    services: string[];
    yearlyDiscount?: string;
  };
}
