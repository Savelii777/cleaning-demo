import { PriceSettings, User, Subscription, VisitBalance, Booking, Payment, Address, AdditionalVisitPurchase } from '@/types';

// ── helpers ──────────────────────────────────────────────────
function daysAgo(d: number): Date {
  const dt = new Date();
  dt.setDate(dt.getDate() - d);
  dt.setHours(10, 0, 0, 0);
  return dt;
}
function daysFromNow(d: number): Date {
  const dt = new Date();
  dt.setDate(dt.getDate() + d);
  dt.setHours(10, 0, 0, 0);
  return dt;
}

// ── Price settings (never change) ───────────────────────────
export const MOCK_PRICE_SETTINGS: PriceSettings = {
  residential: {
    pricePerSqm: 150,
    coefficient: 1.0,
  },
  commercial: {
    pricePerSqm: 180,
    coefficient: 1.2,
  },
  yearlyDiscount: 0.20,
  additionalServices: [
    { name: 'Мойка окон', price: 3000 },
    { name: 'Химчистка мебели', price: 5000 },
    { name: 'Мойка холодильника', price: 1500 },
    { name: 'Мойка духовки', price: 2000 },
    { name: 'Стирка и глажка', price: 2500 },
    { name: 'Уборка балкона', price: 1000 },
  ],
  additionalVisits: {
    regular: 8000,
    deep: 15000,
  },
};

// ── Seed data (relative dates — always fresh) ───────────────
export const SEED_USER: User = {
  id: 'user-1',
  email: 'demo@example.com',
  name: 'Иван Петров',
  phone: '+7 (999) 123-45-67',
  createdAt: daysAgo(45),
  contractSigned: true,
  contractSignedAt: daysAgo(44),
};

export const SEED_ADDRESSES: Address[] = [
  {
    id: 'addr-1',
    userId: 'user-1',
    name: 'Дом',
    address: 'Москва, ул. Тверская, д. 12, кв. 45',
    floor: '7',
    entrance: '2',
    intercom: '45',
    comment: 'Домофон не работает, позвонить по телефону',
  },
  {
    id: 'addr-2',
    userId: 'user-1',
    name: 'Офис',
    address: 'Москва, Ленинский проспект, д. 38А',
    floor: '12',
    entrance: '1',
    intercom: '38',
  },
];

export const SEED_SUBSCRIPTION: Subscription = {
  id: 'sub-1',
  userId: 'user-1',
  propertyType: 'residential',
  subscriptionType: 'monthly',
  area: 75,
  additionalServices: ['Мойка окон', 'Мойка холодильника'],
  basePrice: 11250,
  totalPrice: 15750,
  startDate: daysAgo(44),
  nextBillingDate: daysFromNow(16),
  status: 'active',
  firstPaymentDate: daysAgo(44),
};

export const SEED_VISIT_BALANCE: VisitBalance = {
  userId: 'user-1',
  subscriptionId: 'sub-1',
  regular: {
    base: 2,
    additional: [{ count: 3, expiresAt: daysFromNow(60) }],
  },
  deep: {
    base: 1,
    additional: [{ count: 1, expiresAt: daysFromNow(45) }],
  },
  periodStart: daysAgo(14),
  periodEnd: daysFromNow(16),
};

export const SEED_BOOKINGS: Booking[] = [
  {
    id: 'book-1',
    userId: 'user-1',
    subscriptionId: 'sub-1',
    addressId: 'addr-1',
    visitType: 'regular',
    date: daysFromNow(5),
    timeSlot: '10:00 - 14:00',
    status: 'scheduled',
    isFromBase: true,
  },
  {
    id: 'book-2',
    userId: 'user-1',
    subscriptionId: 'sub-1',
    addressId: 'addr-1',
    visitType: 'deep',
    date: daysAgo(20),
    timeSlot: '14:00 - 18:00',
    status: 'completed',
    staffName: 'Анна Смирнова',
    rating: 5,
    reviewComment: 'Отличная работа, все сделано качественно!',
    isFromBase: true,
  },
  {
    id: 'book-3',
    userId: 'user-1',
    subscriptionId: 'sub-1',
    addressId: 'addr-2',
    visitType: 'regular',
    date: daysAgo(10),
    timeSlot: '09:00 - 13:00',
    status: 'completed',
    staffName: 'Мария Иванова',
    rating: 4,
    isFromBase: true,
  },
  {
    id: 'book-4',
    userId: 'user-1',
    subscriptionId: 'sub-1',
    addressId: 'addr-1',
    visitType: 'regular',
    date: daysAgo(3),
    timeSlot: '10:00 - 14:00',
    status: 'completed',
    staffName: 'Елена Козлова',
    isFromBase: true,
  },
];

export const SEED_ADDITIONAL_PURCHASES: AdditionalVisitPurchase[] = [
  {
    id: 'purchase-1',
    userId: 'user-1',
    visitType: 'regular',
    quantity: 3,
    pricePerVisit: 8000,
    totalPrice: 24000,
    purchaseDate: daysAgo(30),
    expiresAt: daysFromNow(60),
    remaining: 3,
  },
];

export const SEED_PAYMENTS: Payment[] = [
  {
    id: 'pay-1',
    userId: 'user-1',
    subscriptionId: 'sub-1',
    amount: 15750,
    status: 'success',
    paymentDate: daysAgo(14),
    description: 'Подписка — февраль 2026',
    receiptUrl: '/receipts/pay-1.pdf',
  },
  {
    id: 'pay-2',
    userId: 'user-1',
    subscriptionId: 'sub-1',
    amount: 15750,
    status: 'success',
    paymentDate: daysAgo(44),
    description: 'Подписка — январь 2026',
    receiptUrl: '/receipts/pay-2.pdf',
  },
  {
    id: 'pay-3',
    userId: 'user-1',
    additionalVisitPurchaseId: 'purchase-1',
    amount: 24000,
    status: 'success',
    paymentDate: daysAgo(30),
    description: 'Дополнительные визиты: 3× Регулярная',
    receiptUrl: '/receipts/pay-3.pdf',
  },
];
