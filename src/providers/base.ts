import { CreatePaymentRequest, PaymentResponse, ProviderCredentials } from '../types';

export interface PaymentProvider {
    readonly type: string;
    createSession(request: CreatePaymentRequest, credentials: ProviderCredentials): Promise<PaymentResponse>;
}
