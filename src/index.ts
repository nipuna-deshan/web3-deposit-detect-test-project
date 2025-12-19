import express from 'express';
import { createServer } from 'http';
import cors from 'cors';
import bodyParser from 'body-parser';
import monitoringRoutes from './routes/monitoring';
import { defaultNetworks } from './config/networks';
import monitoringService from './services/monitoringService';
import websocketService from './services/websocketService';

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 3000;

// Initialize WebSocket
websocketService.initialize(httpServer);

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
app.use('/api', monitoringRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        timestamp: new Date().toISOString(),
        monitoring: monitoringService.getStatus(),
        websocket: {
            connectedClients: websocketService.getConnectedClients()
        }
    });
});

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        message: 'Web3 Payment Monitor API',
        websocket: `ws://localhost:${PORT}`,
        endpoints: {
            health: 'GET /health',
            status: 'GET /api/status',
            startMonitoring: 'POST /api/networks',
            stopMonitoring: 'POST /api/stop',
            addSubscription: 'POST /api/subscription',
            addToken: 'POST /api/token',
            addNetwork: 'POST /api/network'
        },
        websocketEvents: [
            'connection-success',
            'deposit',
            'confirmation',
            'transfer',
            'status',
            'error'
        ]
    });
});

// Start server
httpServer.listen(PORT, () => {
    console.log(`\n🚀 Server running on http://localhost:${PORT}`);
    console.log(`🔌 WebSocket server running on ws://localhost:${PORT}`);
    console.log(`📡 API endpoints available:`);
    console.log(`   - GET  /health`);
    console.log(`   - GET  /api/status`);
    console.log(`   - POST /api/networks`);
    console.log(`   - POST /api/subscription`);
    console.log(`   - POST /api/token`);
    console.log(`   - POST /api/network`);
    console.log(`   - POST /api/stop`);
    console.log(`\n📨 WebSocket Events:`);
    console.log(`   - connection-success`);
    console.log(`   - deposit`);
    console.log(`   - confirmation`);
    console.log(`   - transfer`);
    console.log(`   - status`);
    console.log(`   - error\n`);
});

// Optional: Auto-start monitoring with default networks
// Uncomment the following lines to automatically start monitoring on server start
// monitoringService.start(defaultNetworks).catch(console.error);