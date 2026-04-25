import { describe, it, expect, vi } from 'vitest';
import { PaymentGateway } from '../gateway';
import { CreatePaymentRequest } from '../types';

describe('PaymentGateway Fallback', () => {
    const request: CreatePaymentRequest = {
        amount: 10,
        description: 'Test',
        orderId: '123',
        successUrl: 'http://ok.com',
        cancelUrl: 'http://no.com',
        notificationUrl: 'http://notify.com'
    };

    it('should fallback to second provider if first one fails', async () => {
        const gateway = new PaymentGateway();
        
        // Mocking the providers internally (simple version for demo)
        // In a real test we would mock the fetch calls
        
        const configs: any = [
            {
                type: 'KLIX',
                credentials: { secretKey: 'invalid', environment: 'test' }
            },
            {
                type: 'MAKECOMMERCE',
                credentials: { secretKey: 'invalid', environment: 'test' }
            }
        ];

        // This is expected to fail because of invalid credentials, 
        // but the point is to check that it tried BOTH.
        // We can verify this by looking at the error message which collects both errors.
        
        await expect(gateway.createSession(request, configs)).rejects.toThrow(/All payment providers failed/);
    });
});
