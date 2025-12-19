export interface WalletSubscription {
    userId: string;
    network: string;
    wallet: string;
    tokens: string[];
}

export interface NetworkConfig {
    id: string;
    chainId: number;
    rpc: {
        http: string;
        ws?: string;
    };
    tokens: {
        [key: string]: string;
    };
    walletSubscriptions: WalletSubscription[];
}

export interface DepositEvent {
    userId: string;
    token: string;
    value: string;
    wallet: string;
    transactionHash: string;
    blockNumber: number;
}

export interface ConfirmationEvent {
    transactionHash: string;
    confirmations: number;
    blockNumber: number;
}

export interface TransferEvent {
    transactionHash: string;
}
