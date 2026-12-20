export type ItemStatus = 'matched' | 'pending';

export interface OrderItem {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: ItemStatus;
}

export interface PayerInfo {
  name: string;
  inn: string;
  kpp: string;
  address: string;
  email: string;
  isFictional: boolean;
  note: string;
}

export interface InvoiceInfo {
  number: string;
  filename: string;
  url: string;
  isTraining: boolean;
  note: string;
}

export interface RawOrderData {
  number: string;
  paymentStatus: 'unpaid' | 'paid';
  processedCount: number;
  totalCount: number;
  currency: string;
  totalKopecks: number;
  payer: PayerInfo;
  invoice: InvoiceInfo;
  items: OrderItem[];
  processingNote: string;
}

/**
 * Orthogonal Axis 1: Order processing lifecycle (from buyer's perspective).
 * Kept strictly separate from payment status.
 */
export type ProcessingStageId =
  | 'received'
  | 'sourcing'
  | 'offer_ready'
  | 'fulfillment'
  | 'shipped'
  | 'completed';

/**
 * Orthogonal Axis 2: Payment status.
 */
export type PaymentStateId = 'not_invoiced' | 'awaiting_payment' | 'paid';

export interface DemoScenario {
  id: ProcessingStageId;
  shortLabel: string;
  stageTitle: string;
  stageSummary: string;
  nextStepText: string;
  buyerActionRequired: boolean;
  buyerActionLabel?: string;
  paymentState: PaymentStateId;
  invoiceAvailable: boolean;
  invoicePreliminary: boolean;
  /** Whether pending item #10 is already matched in this simulated scenario */
  resolvePendingItem: boolean;
  /** Whether all items are still pending (for "received" stage demo) */
  allPending?: boolean;
}
