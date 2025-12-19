import { Router, Request, Response } from 'express';
import monitoringService from '../services/monitoringService';
import { NetworkConfig } from '../types/network.types';

const router = Router();

// POST /api/networks - Start monitoring with network configurations
router.post('/networks', async (req: Request, res: Response) => {
    try {
        const networks: NetworkConfig[] = req.body.networks;

        if (!networks || !Array.isArray(networks)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid request body. Expected { networks: NetworkConfig[] }'
            });
        }

        // Validate networks
        for (const network of networks) {
            if (!network.id || !network.chainId || !network.rpc || !network.tokens) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid network configuration. Each network must have id, chainId, rpc, and tokens'
                });
            }
        }

        await monitoringService.start(networks);

        res.json({
            success: true,
            message: 'Monitoring started successfully',
            networksCount: networks.length
        });
    } catch (error: any) {
        console.error('Error starting monitoring:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to start monitoring',
            error: error.message
        });
    }
});

// POST /api/stop - Stop monitoring
router.post('/stop', async (req: Request, res: Response) => {
    try {
        await monitoringService.stop();

        res.json({
            success: true,
            message: 'Monitoring stopped successfully'
        });
    } catch (error: any) {
        console.error('Error stopping monitoring:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to stop monitoring',
            error: error.message
        });
    }
});

// GET /api/status - Get monitoring status
router.get('/status', (req: Request, res: Response) => {
    const status = monitoringService.getStatus();
    res.json({
        success: true,
        ...status
    });
});

// POST /api/subscription - Add wallet subscription dynamically
router.post('/subscription', (req: Request, res: Response) => {
    try {
        const { userId, network, wallet, tokens } = req.body;

        // Validate request body
        if (!userId || !network || !wallet || !tokens) {
            return res.status(400).json({
                success: false,
                message: 'Invalid request body. Expected { userId, network, wallet, tokens }'
            });
        }

        if (!Array.isArray(tokens)) {
            return res.status(400).json({
                success: false,
                message: 'tokens must be an array of token symbols'
            });
        }

        monitoringService.addWalletSubscription({
            userId,
            network,
            wallet,
            tokens
        });

        res.json({
            success: true,
            message: 'Wallet subscription added successfully',
            subscription: {
                userId,
                network,
                wallet,
                tokens
            }
        });
    } catch (error: any) {
        console.error('Error adding subscription:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to add subscription',
            error: error.message
        });
    }
});

// POST /api/token - Add token to network dynamically
router.post('/token', (req: Request, res: Response) => {
    try {
        const { network, symbol, address } = req.body;

        // Validate request body
        if (!network || !symbol || !address) {
            return res.status(400).json({
                success: false,
                message: 'Invalid request body. Expected { network, symbol, address }'
            });
        }

        monitoringService.addToken(network, symbol, address);

        res.json({
            success: true,
            message: 'Token added successfully',
            token: {
                network,
                symbol,
                address
            }
        });
    } catch (error: any) {
        console.error('Error adding token:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to add token',
            error: error.message
        });
    }
});

// POST /api/network - Add network dynamically
router.post('/network', async (req: Request, res: Response) => {
    try {
        const network: NetworkConfig = req.body;

        // Validate request body
        if (!network.id || !network.chainId || !network.rpc || !network.tokens) {
            return res.status(400).json({
                success: false,
                message: 'Invalid network configuration. Required fields: id, chainId, rpc, tokens'
            });
        }

        if (!network.rpc.http) {
            return res.status(400).json({
                success: false,
                message: 'Network rpc.http is required'
            });
        }

        // Ensure walletSubscriptions exists
        if (!network.walletSubscriptions) {
            network.walletSubscriptions = [];
        }

        await monitoringService.addNetwork(network);

        res.json({
            success: true,
            message: 'Network added successfully',
            network: {
                id: network.id,
                chainId: network.chainId,
                tokensCount: Object.keys(network.tokens).length,
                subscriptionsCount: network.walletSubscriptions.length
            }
        });
    } catch (error: any) {
        console.error('Error adding network:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to add network',
            error: error.message
        });
    }
});

export default router;
