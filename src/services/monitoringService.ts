import { ListenerEngine } from 'web3-payment-notifier';
import { NetworkConfig } from '../types/network.types';
import websocketService from './websocketService';

class MonitoringService {
    private engine: ListenerEngine | null = null;
    private isRunning: boolean = false;

    constructor() {
        console.log('MonitoringService initialized');
    }

    async start(networks: NetworkConfig[]): Promise<void> {
        if (this.isRunning) {
            console.log('⚠️  Monitoring is already running');
            return;
        }

        console.log('🚀 Starting network monitor...');

        this.engine = new ListenerEngine();

        // Listen for deposit events
        this.engine.on('deposit', async (event) => {
            console.log('\n🔔 DEPOSIT EVENT!');
            console.log(`   User ID: ${event.userId}`);
            console.log(`   Token: ${event.token}`);
            console.log(`   Amount: ${event.value}`);
            console.log(`   Wallet: ${event.wallet}`);
            console.log(`   TxHash: ${event.transactionHash}`);

            // Emit to WebSocket clients
            websocketService.emitDeposit(event);

            // Your business logic here:
            // - Save to database
            // - Send notification
            // - Update user balance

            // Optional: Wait for confirmation
            console.log('\n⏳ Waiting for confirmation...');
            try {
                const network = networks.find(n => n.id === event.network);
                if (network && this.engine) {
                    await this.engine.waitForTransactionConfirmation(
                        network.chainId,
                        event.transactionHash,
                        5
                    );
                }
            } catch (error: any) {
                console.error(`Error: ${error.message}`);
                websocketService.emitError(error.message);
            }
        });

        // Listen for confirmation events
        this.engine.on('confirmation', (event) => {
            console.log('\n✅ TRANSACTION CONFIRMED!');
            console.log(`   TxHash: ${event.transactionHash}`);
            console.log(`   Confirmations: ${event.confirmations}`);
            console.log(`   Block: ${event.blockNumber}`);

            // Emit to WebSocket clients
            websocketService.emitConfirmation(event);

            // 💰 THIS IS WHERE YOU CREDIT THE USER!
            // - Update database: user.balance += amount
            // - Mark transaction as confirmed
            // - Send email notification
        });

        // Listen for all transfer events (optional)
        this.engine.on('transfer', (event) => {
            console.log('\n📤 Transfer event:', event.transactionHash);
            
            // Emit to WebSocket clients
            websocketService.emitTransfer(event);
        });

        await this.engine.start(networks);

        this.isRunning = true;

        console.log('\n✅ Monitoring started!');
        console.log('Listening for events...\n');
    }

    async stop(): Promise<void> {
        if (!this.isRunning || !this.engine) {
            console.log('⚠️  Monitoring is not running');
            return;
        }

        console.log('🛑 Stopping network monitor...');
        
        // Note: Add stop method if available in ListenerEngine
        // await this.engine.stop();
        
        this.engine = null;
        this.isRunning = false;

        console.log('✅ Monitoring stopped');
    }

    getStatus(): { isRunning: boolean } {
        return { isRunning: this.isRunning };
    }

    addWalletSubscription(subscription: { userId: string; network: string; wallet: string; tokens: string[] }): void {
        if (!this.isRunning || !this.engine) {
            throw new Error('Monitoring is not running. Start monitoring first.');
        }

        console.log(`\n🔄 Adding wallet subscription for user: ${subscription.userId}`);
        console.log(`   Network: ${subscription.network}`);
        console.log(`   Wallet: ${subscription.wallet}`);
        console.log(`   Tokens: ${subscription.tokens.join(', ')}\n`);

        this.engine.addWalletSubscription(subscription);

        // Emit status update via WebSocket
        websocketService.emitStatus({
            action: 'wallet_subscription_added',
            subscription
        });

        console.log('✅ Wallet subscription added successfully\n');
    }

    addToken(network: string, tokenSymbol: string, tokenAddress: string): void {
        if (!this.isRunning || !this.engine) {
            throw new Error('Monitoring is not running. Start monitoring first.');
        }

        console.log(`\n🪙 Adding token to network: ${network}`);
        console.log(`   Symbol: ${tokenSymbol}`);
        console.log(`   Address: ${tokenAddress}\n`);

        this.engine.addToken(network, tokenSymbol, tokenAddress);

        // Emit status update via WebSocket
        websocketService.emitStatus({
            action: 'token_added',
            token: {
                network,
                symbol: tokenSymbol,
                address: tokenAddress
            }
        });

        console.log('✅ Token added successfully\n');
    }

    async addNetwork(network: NetworkConfig): Promise<void> {
        if (!this.isRunning || !this.engine) {
            throw new Error('Monitoring is not running. Start monitoring first.');
        }

        console.log(`\n🌐 Adding new network: ${network.id}`);
        console.log(`   Chain ID: ${network.chainId}`);
        console.log(`   RPC: ${network.rpc.http}`);
        console.log(`   Tokens: ${Object.keys(network.tokens).join(', ')}`);
        console.log(`   Wallet Subscriptions: ${network.walletSubscriptions.length}\n`);

        await this.engine.addNetwork(network);

        // Emit status update via WebSocket
        websocketService.emitStatus({
            action: 'network_added',
            network: {
                id: network.id,
                chainId: network.chainId,
                tokensCount: Object.keys(network.tokens).length,
                subscriptionsCount: network.walletSubscriptions.length
            }
        });

        console.log('✅ Network added successfully\n');
    }
}

export default new MonitoringService();
