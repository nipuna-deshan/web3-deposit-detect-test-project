import { NetworkConfig } from '../types/network.types';

export const defaultNetworks: NetworkConfig[] = [
    {
        id: "abstract-testnet",
        chainId: 11124,
        rpc: {
            http: "https://api.testnet.abs.xyz",
            ws: "wss://api.testnet.abs.xyz/ws"
        },
        tokens: {
            TOKEN: "0xEb653D74E30fA07E85a19F4BbA8aBc41bA4c4622",
            USDC: "0xe4C7fBB0a626ed208021ccabA6Be1566905E2dFc",
            CTT: "0xF1f196AAfB0f3be2e8aA6a6365e7FE5A72e6F2f7"
        },
        walletSubscriptions: [
            {
                userId: "user-1",
                network: "abstract-testnet",
                wallet: "0x0db9363cE61D834d00Ba1Ac6B6d1FF166C9Df507",
                tokens: ["USDC", "TOKEN"]
            },
            {
                userId: "user-2",
                network: "abstract-testnet",
                wallet: "0x0987654321098765432109876543210987654321",
                tokens: ["USDC"]
            }
        ]
    }
];
