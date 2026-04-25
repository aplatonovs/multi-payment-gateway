import crypto from 'crypto';
import { PaymentProvider } from './base';
import { CreatePaymentRequest, PaymentResponse, ProviderCredentials } from '../types';

export class MakeCommerceProvider implements PaymentProvider {
    readonly type = 'MAKECOMMERCE';

    private getBaseUrl(env?: string): string {
        return env === 'live'
            ? 'https://api.maksekeskus.ee/v1'
            : 'https://api.test.maksekeskus.ee/v1';
    }

    static calculateSignature(data: Record<string, any>, secretKey: string): string {
        const sortedKeys = Object.keys(data)
            .filter(key => key !== 'signature')
            .sort();

        const message = sortedKeys
            .map(key => data[key])
            .join('');

        return crypto
            .createHmac('sha512', secretKey)
            .update(message)
            .digest('hex')
            .toUpperCase();
    }

    async createSession(request: CreatePaymentRequest, credentials: ProviderCredentials): Promise<PaymentResponse> {
        const brandId = credentials.brandId || credentials.apiKey;
        const secretKey = credentials.secretKey;

        if (!brandId || !secretKey) {
            throw new Error('MakeCommerce configuration is missing brandId or secretKey');
        }

        const baseUrl = this.getBaseUrl(credentials.environment);
        const locale = request.locale || 'en';

        const mkData = {
            transaction: {
                amount: request.amount,
                currency: 'EUR',
                reference: request.orderId,
                return_url: request.successUrl,
                cancel_url: request.cancelUrl,
                notification_url: request.notificationUrl,
            },
            customer: {
                name: request.fullName || 'Customer',
                email: request.email || '',
                country: 'LV',
                locale: locale,
                ip: request.ip || '127.0.0.1',
            }
        };

        const authHeader = `Basic ${Buffer.from(`${brandId}:${secretKey}`).toString('base64')}`;

        const response = await fetch(`${baseUrl}/transactions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': authHeader,
            },
            body: JSON.stringify(mkData),
        });

        if (!response.ok) {
            const errorBody = await response.json().catch(() => ({}));
            throw new Error(`MakeCommerce API error: ${response.status} ${JSON.stringify(errorBody)}`);
        }

        const data = await response.json();
        
        let checkoutUrl = data.payment_methods?.checkout_url;
        if (!checkoutUrl && data.payment_methods?.banklinks?.length > 0) {
            checkoutUrl = data.payment_methods.banklinks[0].url;
        }

        if (!checkoutUrl) {
            throw new Error("MakeCommerce did not return a payment URL");
        }

        return {
            paymentUrl: checkoutUrl,
            transactionId: data.id,
            provider: 'MAKECOMMERCE',
        };
    }
}
