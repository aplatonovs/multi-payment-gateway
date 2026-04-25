# Multi-Provider Payment Gateway (Cascading Fallback)

A resilient TypeScript library for integrating multiple payment gateways with automatic cascading fallback. Designed for high-availability e-commerce and fintech applications in the Baltic/Nordic region.

## Features

- **Cascading Fallback**: If one provider is down, the gateway automatically tries the next one in your list.
- **Unified Interface**: One request format for all providers.
- **Popular Providers**: Out-of-the-box support for:
  - **Klix** (Citadele)
  - **MakeCommerce** (Maksekeskus)
  - **Montonio** (Stargate V2)
- **Type-Safe**: Full TypeScript support with Zod validation.
- **Zero Heavy Dependencies**: Lightweight and fast.

## Installation

```bash
npm install @coophome/multi-payment-gateway
```

## Quick Start

```typescript
import { PaymentGateway, CreatePaymentRequest } from '@coophome/multi-payment-gateway';

const gateway = new PaymentGateway();

const request: CreatePaymentRequest = {
    amount: 100.50,
    currency: 'EUR',
    description: 'Invoice #12345',
    orderId: 'inv_12345',
    successUrl: 'https://your-site.com/success',
    cancelUrl: 'https://your-site.com/cancel',
    notificationUrl: 'https://your-site.com/api/webhooks/payment',
    fullName: 'John Doe',
    email: 'john@example.com'
};

const configs = [
    {
        type: 'KLIX',
        credentials: {
            apiKey: 'your-brand-id',
            secretKey: 'your-secret-key',
            environment: 'live'
        }
    },
    {
        type: 'MAKECOMMERCE',
        credentials: {
            brandId: 'your-brand-id',
            secretKey: 'your-secret-key',
            environment: 'live'
        }
    }
];

try {
    const session = await gateway.createSession(request, configs);
    console.log(`Redirect user to: ${session.paymentUrl}`);
} catch (error) {
    console.error('All providers failed', error);
}
```

## Webhook Signature Verification

### MakeCommerce (Maksekeskus)

```typescript
import { WebhookUtils } from '@coophome/multi-payment-gateway';

const isValid = WebhookUtils.calculateSignature(payload, 'your-secret-key') === payload.signature;
```

## Why use this?

Payment gateways sometimes experience downtime or maintenance windows. In a production environment, losing a payment means losing a customer. This library ensures that if your primary provider (e.g., Klix) is having issues, the system will instantly try to create a session via your secondary provider (e.g., MakeCommerce) without the user even noticing.

## License

MIT
