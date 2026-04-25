import { PaymentProvider } from './base';
import { CreatePaymentRequest, PaymentResponse, ProviderCredentials } from '../types';

export class KlixProvider implements PaymentProvider {
    readonly type = 'KLIX';

    private getBaseUrl(env?: string): string {
        return env === 'live'
            ? 'https://portal.klix.app/api/v1'
            : 'https://portal-debug.klix.app/api/v1';
    }

    async createSession(request: CreatePaymentRequest, credentials: ProviderCredentials): Promise<PaymentResponse> {
        const brandId = credentials.brandId || credentials.apiKey;
        const secretKey = credentials.secretKey;

        if (!brandId || !secretKey) {
            throw new Error('Klix configuration is missing brandId or secretKey');
        }

        const baseUrl = this.getBaseUrl(credentials.environment);
        const locale = request.locale || 'en';

        const klixData: any = {
            brand_id: brandId,
            purchase: {
                amount: Math.round(request.amount * 100),
                currency: 'EUR',
                merchant_reference: request.orderId,
                language: locale,
                products: [
                    {
                        price: Math.round(request.amount * 100),
                        quantity: 1,
                        name: request.description,
                    }
                ]
            },
            success_redirect: request.successUrl,
            failure_redirect: request.failureUrl || request.cancelUrl,
            cancel_redirect: request.cancelUrl,
            success_callback: request.notificationUrl,
        };

        if (request.email) {
            klixData.client = {
                email: request.email,
                full_name: request.fullName,
            };
        }

        const response = await fetch(`${baseUrl}/purchases/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${secretKey}`,
            },
            body: JSON.stringify(klixData),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`Klix API error: ${response.status} ${JSON.stringify(errorData)}`);
        }

        const data = await response.json();

        return {
            paymentUrl: data.checkout_url,
            transactionId: data.id,
            provider: 'KLIX',
        };
    }
}
