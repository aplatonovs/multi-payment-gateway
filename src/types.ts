import { z } from 'zod';

export const PaymentProviderType = z.enum(['KLIX', 'MAKECOMMERCE', 'MONTONIO']);
export type PaymentProviderType = z.infer<typeof PaymentProviderType>;

export const CreatePaymentRequestSchema = z.object({
    amount: z.number().positive(),
    currency: z.string().default('EUR'),
    description: z.string(),
    orderId: z.string(),
    locale: z.string().optional(),
    email: z.string().email().optional(),
    fullName: z.string().optional(),
    ip: z.string().optional(),
    successUrl: z.string().url(),
    cancelUrl: z.string().url(),
    failureUrl: z.string().url().optional(),
    notificationUrl: z.string().url(),
});

export type CreatePaymentRequest = z.infer<typeof CreatePaymentRequestSchema>;

export interface PaymentResponse {
    paymentUrl: string;
    transactionId: string;
    provider: PaymentProviderType;
}

export interface ProviderCredentials {
    apiKey?: string;
    brandId?: string;
    secretKey: string;
    environment: 'test' | 'live';
}

export interface ProviderConfig {
    type: PaymentProviderType;
    credentials: ProviderCredentials;
}
