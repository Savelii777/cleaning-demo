/**
 * ─── LocalStorage-backed Fake Backend ────────────────────────
 *
 * Acts exactly like a REST API but persists everything in
 * localStorage.  On first load it seeds the store with demo
 * data.  Every mutation writes back immediately.
 *
 * Usage in components stays the same: MockAPI.getBookings() etc.
 * ──────────────────────────────────────────────────────────────
 */

import {
  User,
  Subscription,
  VisitBalance,
  Booking,
  Payment,
  Address,
  AdditionalVisitPurchase,
  CalculatorResult,
  PropertyType,
  SubscriptionType,
  VisitType,
} from '@/types';
import {
  SEED_USER,
  SEED_SUBSCRIPTION,
  SEED_VISIT_BALANCE,
  SEED_BOOKINGS,
  SEED_PAYMENTS,
  SEED_ADDRESSES,
  SEED_ADDITIONAL_PURCHASES,
  MOCK_PRICE_SETTINGS,
} from './mockData';

// ── helpers ──────────────────────────────────────────────────
const delay = (ms: number = 400) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const STORAGE_VERSION = 'v3'; // bump to force re-seed

/** Serialize a value (plain JSON — dates become ISO strings automatically) */
function serialize<T>(data: T): string {
  return JSON.stringify(data);
}

/** Deserialize a value (ISO date strings → Date objects) */
const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/;
function deserialize<T>(raw: string): T {
  return JSON.parse(raw, (_key, val) => {
    if (typeof val === 'string' && ISO_RE.test(val)) return new Date(val);
    return val;
  }) as T;
}

// ── Store wrapper ────────────────────────────────────────────
type StoreKey =
  | 'user'
  | 'subscription'
  | 'visitBalance'
  | 'bookings'
  | 'payments'
  | 'addresses'
  | 'additionalPurchases';

function nsKey(key: StoreKey) {
  return `cs_${STORAGE_VERSION}_${key}`;
}

function storeGet<T>(key: StoreKey): T | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(nsKey(key));
  if (!raw) return null;
  return deserialize<T>(raw);
}

function storeSet<T>(key: StoreKey, data: T): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(nsKey(key), serialize(data));
}

/** Ensure seed data exists. Safe to call repeatedly. */
function ensureSeeded() {
  if (typeof window === 'undefined') return;
  if (localStorage.getItem(nsKey('user'))) return; // already seeded
  storeSet('user', SEED_USER);
  storeSet('subscription', SEED_SUBSCRIPTION);
  storeSet('visitBalance', SEED_VISIT_BALANCE);
  storeSet('bookings', SEED_BOOKINGS);
  storeSet('payments', SEED_PAYMENTS);
  storeSet('addresses', SEED_ADDRESSES);
  storeSet('additionalPurchases', SEED_ADDITIONAL_PURCHASES);
}

// ── MockAPI class ────────────────────────────────────────────
export class MockAPI {
  // ────── User ──────────────────────────────────────────────
  static async getUser(): Promise<User> {
    ensureSeeded();
    await delay();
    return storeGet<User>('user') ?? SEED_USER;
  }

  static async updateUser(data: Partial<User>): Promise<User> {
    ensureSeeded();
    await delay();
    const user = storeGet<User>('user') ?? SEED_USER;
    const updated = { ...user, ...data };
    storeSet('user', updated);
    return updated;
  }

  static async signContract(smsCode: string): Promise<boolean> {
    ensureSeeded();
    await delay();
    if (smsCode !== '1234') throw new Error('Неверный код подтверждения');
    const user = storeGet<User>('user') ?? SEED_USER;
    storeSet('user', {
      ...user,
      contractSigned: true,
      contractSignedAt: new Date(),
    });
    return true;
  }

  // ────── Addresses ─────────────────────────────────────────
  static async getAddresses(): Promise<Address[]> {
    ensureSeeded();
    await delay();
    return storeGet<Address[]>('addresses') ?? [];
  }

  static async createAddress(
    address: Omit<Address, 'id' | 'userId'>
  ): Promise<Address> {
    ensureSeeded();
    await delay();
    const list = storeGet<Address[]>('addresses') ?? [];
    if (list.length >= 3) throw new Error('Максимум 3 адреса');
    const newAddr: Address = {
      ...address,
      id: `addr-${Date.now()}`,
      userId: SEED_USER.id,
    };
    storeSet('addresses', [...list, newAddr]);
    return newAddr;
  }

  static async updateAddress(
    id: string,
    data: Partial<Address>
  ): Promise<Address> {
    ensureSeeded();
    await delay();
    const list = storeGet<Address[]>('addresses') ?? [];
    const idx = list.findIndex((a) => a.id === id);
    if (idx === -1) throw new Error('Адрес не найден');
    list[idx] = { ...list[idx], ...data };
    storeSet('addresses', list);
    return list[idx];
  }

  static async deleteAddress(id: string): Promise<boolean> {
    ensureSeeded();
    await delay();
    const list = storeGet<Address[]>('addresses') ?? [];
    storeSet(
      'addresses',
      list.filter((a) => a.id !== id)
    );
    return true;
  }

  // ────── Subscription ──────────────────────────────────────
  static async getSubscription(): Promise<Subscription | null> {
    ensureSeeded();
    await delay();
    return storeGet<Subscription>('subscription');
  }

  static async createSubscription(
    data: Omit<
      Subscription,
      | 'id'
      | 'userId'
      | 'startDate'
      | 'nextBillingDate'
      | 'firstPaymentDate'
      | 'status'
    >
  ): Promise<Subscription> {
    ensureSeeded();
    await delay();
    const now = new Date();
    const nextBilling = new Date(now);
    nextBilling.setMonth(nextBilling.getMonth() + 1);
    const sub: Subscription = {
      ...data,
      id: `sub-${Date.now()}`,
      userId: SEED_USER.id,
      startDate: now,
      nextBillingDate: nextBilling,
      firstPaymentDate: now,
      status: 'active',
    };
    storeSet('subscription', sub);

    // create first payment
    const payments = storeGet<Payment[]>('payments') ?? [];
    payments.unshift({
      id: `pay-${Date.now()}`,
      userId: SEED_USER.id,
      subscriptionId: sub.id,
      amount: sub.totalPrice,
      status: 'success',
      paymentDate: now,
      description: `Подписка — первый платёж`,
      receiptUrl: `/receipts/pay-${Date.now()}.pdf`,
    });
    storeSet('payments', payments);

    // reset visit balance for new subscription
    storeSet('visitBalance', {
      userId: SEED_USER.id,
      subscriptionId: sub.id,
      regular: { base: 2, additional: [] },
      deep: { base: 1, additional: [] },
      periodStart: now,
      periodEnd: nextBilling,
    } satisfies VisitBalance);

    return sub;
  }

  static async pauseSubscription(id: string): Promise<Subscription> {
    ensureSeeded();
    await delay();
    const sub = storeGet<Subscription>('subscription');
    if (!sub || sub.id !== id) throw new Error('Подписка не найдена');
    const updated = { ...sub, status: 'paused' as const };
    storeSet('subscription', updated);
    return updated;
  }

  static async cancelSubscription(id: string): Promise<Subscription> {
    ensureSeeded();
    await delay();
    const sub = storeGet<Subscription>('subscription');
    if (!sub || sub.id !== id) throw new Error('Подписка не найдена');
    const updated = { ...sub, status: 'cancelled' as const };
    storeSet('subscription', updated);
    return updated;
  }

  // ────── Visit Balance ─────────────────────────────────────
  static async getVisitBalance(): Promise<VisitBalance> {
    ensureSeeded();
    await delay();
    return storeGet<VisitBalance>('visitBalance') ?? SEED_VISIT_BALANCE;
  }

  // ────── Bookings ──────────────────────────────────────────
  static async getBookings(): Promise<Booking[]> {
    ensureSeeded();
    await delay();
    return storeGet<Booking[]>('bookings') ?? [];
  }

  static async createBooking(
    data: Omit<Booking, 'id' | 'userId' | 'status'>
  ): Promise<Booking> {
    ensureSeeded();
    await delay();

    const sub = storeGet<Subscription>('subscription');
    const bookings = storeGet<Booking[]>('bookings') ?? [];

    // 72-hour restriction for first booking
    if (sub) {
      const firstPayment = new Date(sub.firstPaymentDate).getTime();
      const bookDate = new Date(data.date).getTime();
      const hoursSince = (bookDate - firstPayment) / 36e5;
      const hasAny = bookings.some((b) => b.status !== 'cancelled');
      if (!hasAny && hoursSince < 72) {
        throw new Error(
          'Первое бронирование возможно только через 72 часа после оплаты'
        );
      }
    }

    // 24-hour minimum
    const hoursUntil =
      (new Date(data.date).getTime() - Date.now()) / 36e5;
    if (hoursUntil < 24) {
      throw new Error('Бронирование возможно минимум за 24 часа');
    }

    // Decrement visit balance
    const balance = storeGet<VisitBalance>('visitBalance');
    if (balance) {
      const pool = data.visitType === 'regular' ? balance.regular : balance.deep;
      if (pool.base > 0) {
        pool.base -= 1;
      } else if (pool.additional.length > 0) {
        // use from first additional bucket
        pool.additional[0].count -= 1;
        if (pool.additional[0].count <= 0) pool.additional.shift();
      }
      storeSet('visitBalance', balance);
    }

    const newBooking: Booking = {
      ...data,
      id: `book-${Date.now()}`,
      userId: SEED_USER.id,
      status: 'scheduled',
    };
    storeSet('bookings', [...bookings, newBooking]);
    return newBooking;
  }

  static async updateBooking(
    id: string,
    data: Partial<Booking>
  ): Promise<Booking> {
    ensureSeeded();
    await delay();
    const bookings = storeGet<Booking[]>('bookings') ?? [];
    const idx = bookings.findIndex((b) => b.id === id);
    if (idx === -1) throw new Error('Бронирование не найдено');

    const booking = bookings[idx];
    const hoursUntil =
      (new Date(booking.date).getTime() - Date.now()) / 36e5;
    if (hoursUntil < 24) {
      throw new Error('Изменения возможны минимум за 24 часа до визита');
    }

    bookings[idx] = { ...booking, ...data };
    storeSet('bookings', bookings);
    return bookings[idx];
  }

  static async cancelBooking(id: string): Promise<Booking> {
    ensureSeeded();
    await delay();
    const bookings = storeGet<Booking[]>('bookings') ?? [];
    const idx = bookings.findIndex((b) => b.id === id);
    if (idx === -1) throw new Error('Бронирование не найдено');

    const booking = bookings[idx];
    const hoursUntil =
      (new Date(booking.date).getTime() - Date.now()) / 36e5;
    if (hoursUntil < 24) {
      throw new Error('Отмена возможна минимум за 24 часа до визита');
    }

    // Refund balance
    const balance = storeGet<VisitBalance>('visitBalance');
    if (balance && booking.isFromBase) {
      const pool =
        booking.visitType === 'regular' ? balance.regular : balance.deep;
      pool.base += 1;
      storeSet('visitBalance', balance);
    }

    bookings[idx] = { ...booking, status: 'cancelled' };
    storeSet('bookings', bookings);
    return bookings[idx];
  }

  static async rateBooking(
    id: string,
    rating: number,
    comment?: string
  ): Promise<Booking> {
    ensureSeeded();
    await delay();
    const bookings = storeGet<Booking[]>('bookings') ?? [];
    const idx = bookings.findIndex((b) => b.id === id);
    if (idx === -1) throw new Error('Бронирование не найдено');
    bookings[idx] = { ...bookings[idx], rating, reviewComment: comment };
    storeSet('bookings', bookings);
    return bookings[idx];
  }

  // ────── Additional Visits ─────────────────────────────────
  static async getAdditionalPurchases(): Promise<
    AdditionalVisitPurchase[]
  > {
    ensureSeeded();
    await delay();
    return storeGet<AdditionalVisitPurchase[]>('additionalPurchases') ?? [];
  }

  static async purchaseAdditionalVisits(
    visitType: VisitType,
    quantity: number
  ): Promise<AdditionalVisitPurchase> {
    ensureSeeded();
    await delay();
    const pricePerVisit = MOCK_PRICE_SETTINGS.additionalVisits[visitType];
    const now = new Date();
    const expiresAt = new Date(now);
    expiresAt.setDate(expiresAt.getDate() + 90);

    const purchase: AdditionalVisitPurchase = {
      id: `purchase-${Date.now()}`,
      userId: SEED_USER.id,
      visitType,
      quantity,
      pricePerVisit,
      totalPrice: pricePerVisit * quantity,
      purchaseDate: now,
      expiresAt,
      remaining: quantity,
    };

    // save purchase
    const purchases =
      storeGet<AdditionalVisitPurchase[]>('additionalPurchases') ?? [];
    storeSet('additionalPurchases', [purchase, ...purchases]);

    // update visit balance — add to additional pool
    const balance = storeGet<VisitBalance>('visitBalance');
    if (balance) {
      const pool =
        visitType === 'regular' ? balance.regular : balance.deep;
      pool.additional.push({ count: quantity, expiresAt });
      storeSet('visitBalance', balance);
    }

    // create payment record
    const payments = storeGet<Payment[]>('payments') ?? [];
    payments.unshift({
      id: `pay-${Date.now()}`,
      userId: SEED_USER.id,
      additionalVisitPurchaseId: purchase.id,
      amount: purchase.totalPrice,
      status: 'success',
      paymentDate: now,
      description: `Дополнительные визиты: ${quantity}× ${visitType === 'regular' ? 'Регулярная' : 'Генеральная'}`,
      receiptUrl: `/receipts/pay-${Date.now()}.pdf`,
    });
    storeSet('payments', payments);

    return purchase;
  }

  // ────── Payments ──────────────────────────────────────────
  static async getPayments(): Promise<Payment[]> {
    ensureSeeded();
    await delay();
    return storeGet<Payment[]>('payments') ?? [];
  }

  static async initiatePayment(
    amount: number,
    description: string
  ): Promise<{ paymentUrl: string; paymentId: string }> {
    await delay();
    return {
      paymentUrl: '/payment/mock',
      paymentId: `pay-${Date.now()}`,
    };
  }

  // ────── Calculator ────────────────────────────────────────
  static async calculatePrice(
    area: number,
    propertyType: PropertyType,
    subscriptionType: SubscriptionType,
    selectedServices: string[]
  ): Promise<CalculatorResult> {
    await delay(300);
    const settings = MOCK_PRICE_SETTINGS;
    const ps =
      propertyType === 'residential'
        ? settings.residential
        : settings.commercial;

    const basePrice = area * ps.pricePerSqm * ps.coefficient;
    const servicesPrice = selectedServices.reduce((total, name) => {
      const svc = settings.additionalServices.find((s) => s.name === name);
      return total + (svc?.price || 0);
    }, 0);
    const monthlyPrice = basePrice + servicesPrice;
    const yearlyPrice = monthlyPrice * 12 * (1 - settings.yearlyDiscount);

    return {
      area,
      propertyType,
      subscriptionType,
      selectedServices,
      basePrice,
      servicesPrice,
      monthlyPrice,
      yearlyPrice,
      breakdown: {
        baseCalculation: `${area} м² × ${ps.pricePerSqm} ₽ × ${ps.coefficient} = ${basePrice.toFixed(0)} ₽`,
        services: selectedServices.map((name) => {
          const svc = settings.additionalServices.find(
            (s) => s.name === name
          );
          return `${name}: ${svc?.price} ₽`;
        }),
        yearlyDiscount:
          subscriptionType === 'yearly'
            ? `Скидка ${settings.yearlyDiscount * 100}%: -${(monthlyPrice * 12 * settings.yearlyDiscount).toFixed(0)} ₽`
            : undefined,
      },
    };
  }

  static async getPriceSettings() {
    await delay(200);
    return MOCK_PRICE_SETTINGS;
  }

  // ────── Admin / Debug ─────────────────────────────────────
  /** Wipe all data and re-seed */
  static resetAll() {
    if (typeof window === 'undefined') return;
    const keys: StoreKey[] = [
      'user',
      'subscription',
      'visitBalance',
      'bookings',
      'payments',
      'addresses',
      'additionalPurchases',
    ];
    keys.forEach((k) => localStorage.removeItem(nsKey(k)));
    ensureSeeded();
  }
}
