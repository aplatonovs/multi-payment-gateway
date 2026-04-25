import jwt from 'jsonwebtoken';
import { PaymentProvider } from './base';
import { CreatePaymentRequest, PaymentResponse, ProviderCredentials } from '../types';

export class MontonioProvider implements PaymentProvider {
    readonly type = 'MONTONIO';

    private getBaseUrl(env?: string): string {
        return env === 'live'
            ? 'https://stargate.montonio.com/api/orders'
            : 'https://sandbox-stargate.montonio.com/api/orders';
    }

    async createSession(request: CreatePaymentRequest, credentials: ProviderCredentials): Promise<PaymentResponse> {
        const accessKey = credentials.apiKey || credentials.accessKey || credentials.brandId;
        const secretKey = credentials.secretKey;

        if (!accessKey || !secretKey) {
            throw new Error('Montonio configuration is missing accessKey/brandId or secretKey');
        }

        const endpoint = this.getBaseUrl(credentials.environment);
        
        const nameParts = (request.fullName || 'Customer User').split(' ');
        const firstName = nameParts[0] || 'Customer';
        const lastName = nameParts.slice(1).join(' ') || 'User';

        const payload = {
            accessKey: accessKey,
            grandTotal: parseFloat(Number(request.amount).toFixed(2)),
            currency: 'EUR',
            merchantReference: request.orderId,
            returnUrl: request.successUrl,
            notificationUrl: request.notificationUrl,
            locale: request.locale || 'en',
            customer: {
                firstName: firstName,
                lastName: lastName,
                email: request.email || '',
            },
            payment: {
                method: 'paymentInitiation',
                amount: parseFloat(Number(request.amount).toFixed(2)),
                currency: 'EUR',
            },
        };

        const token = jwt.sign(payload, secretKey, { 
            algorithm: 'HS256',
            expiresIn: '10m'
        });

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ data: token }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Montonio API error: ${response.status} ${errorText}`);
        }

        const data = await response.json();
        
        if (!data.paymentUrl) {
            throw new Error('Montonio did not return a paymentUrl');
        }

        return {
            paymentUrl: data.paymentUrl,
            transactionId: `mnt_${request.orderId}_${Date.now()}`,
            provider: 'MONTONIO',
        };
    }
}
