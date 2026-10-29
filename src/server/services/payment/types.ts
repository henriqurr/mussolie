export type PaymentMethod = 'pix' | 'cartao';

export type PaymentRequest = {
  orderId: string;
  amountCents: number;
  method: PaymentMethod;
  installments: number;
  customer: { name: string; email: string; document: string };
  card?: { number: string; holder: string; expiry: string; cvv: string };
};

export type PaymentResult = {
  status: PaymentStatus;
  externalId: string;
  message?: string;
  pix?: { copyPaste: string; expiresAt: string };
  /** Safe-to-store details (never the full card number or CVV). */
  details: Record<string, unknown>;
};

export interface PaymentProvider {
  readonly id: string;
  createPayment(request: PaymentRequest): Promise<PaymentResult>;
}

export enum PaymentStatus {
  Approved = 'approved',
  Declined = 'declined',
  Pending = 'pending',
}
