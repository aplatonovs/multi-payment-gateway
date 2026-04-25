import { CreatePaymentRequest, PaymentResponse, ProviderConfig } from './types';
import { PaymentProvider } from './providers/base';
import { KlixProvider } from './providers/klix';
import { MakeCommerceProvider } from './providers/makecommerce';
import { MontonioProvider } from './providers/montonio';

export class PaymentGateway {
    private providers: Map<string, PaymentProvider> = new Map();

    constructor() {
        this.registerProvider(new KlixProvider());
        this.registerProvider(new MakeCommerceProvider());
        this.registerProvider(new MontonioProvider());
    }

    private registerProvider(provider: PaymentProvider) {
        this.providers.set(provider.type, provider);
    }

    /**
     * Creates a payment session with automatic cascading fallback.
     * It will try providers in the order they are provided in the configs array.
     */
    async createSession(
        request: CreatePaymentRequest,
        configs: ProviderConfig[]
    ): Promise<PaymentResponse> {
        if (configs.length === 0) {
            throw new Error('No payment provider configurations provided');
        }

        const errors: Error[] = [];

        for (const config of configs) {
            const provider = this.providers.get(config.type);
            
            if (!provider) {
                console.warn(`Provider ${config.type} is not supported, skipping...`);
                continue;
            }

            try {
                return await provider.createSession(request, config.credentials);
            } catch (error) {
                console.error(`Payment provider ${config.type} failed:`, error);
                errors.push(error as Error);
                // Continue to next provider
            }
        }

        throw new Error(
            `All payment providers failed. Errors: ${errors.map(e => e.message).join('; ')}`
        );
    }
}
