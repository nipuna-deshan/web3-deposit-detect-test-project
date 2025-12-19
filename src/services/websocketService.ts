import { Server as SocketIOServer } from 'socket.io';
import { Server as HttpServer } from 'http';

class WebSocketService {
    private io: SocketIOServer | null = null;
    private connectedClients: number = 0;

    initialize(httpServer: HttpServer): void {
        this.io = new SocketIOServer(httpServer, {
            cors: {
                origin: "*",
                methods: ["GET", "POST"]
            }
        });

        this.io.on('connection', (socket) => {
            this.connectedClients++;
            console.log(`\n🔌 WebSocket client connected (ID: ${socket.id})`);
            console.log(`   Total clients: ${this.connectedClients}\n`);

            socket.emit('connection-success', {
                message: 'Connected to Web3 Payment Monitor',
                socketId: socket.id,
                timestamp: new Date().toISOString()
            });

            socket.on('disconnect', () => {
                this.connectedClients--;
                console.log(`\n❌ WebSocket client disconnected (ID: ${socket.id})`);
                console.log(`   Total clients: ${this.connectedClients}\n`);
            });
        });

        console.log('✅ WebSocket server initialized');
    }

    emitDeposit(event: any): void {
        if (this.io) {
            this.io.emit('deposit', {
                type: 'DEPOSIT',
                data: {
                    userId: event.userId,
                    token: event.token,
                    amount: event.value,
                    wallet: event.wallet,
                    transactionHash: event.transactionHash,
                    blockNumber: event.blockNumber,
                    network: event.network
                },
                timestamp: new Date().toISOString()
            });
        }
    }

    emitConfirmation(event: any): void {
        if (this.io) {
            this.io.emit('confirmation', {
                type: 'CONFIRMATION',
                data: {
                    transactionHash: event.transactionHash,
                    confirmations: event.confirmations,
                    blockNumber: event.blockNumber
                },
                timestamp: new Date().toISOString()
            });
        }
    }

    emitTransfer(event: any): void {
        if (this.io) {
            this.io.emit('transfer', {
                type: 'TRANSFER',
                data: {
                    transactionHash: event.transactionHash,
                    from: event.from,
                    to: event.to,
                    value: event.value
                },
                timestamp: new Date().toISOString()
            });
        }
    }

    emitError(error: string): void {
        if (this.io) {
            this.io.emit('error', {
                type: 'ERROR',
                message: error,
                timestamp: new Date().toISOString()
            });
        }
    }

    emitStatus(status: any): void {
        if (this.io) {
            this.io.emit('status', {
                type: 'STATUS',
                data: status,
                timestamp: new Date().toISOString()
            });
        }
    }

    getConnectedClients(): number {
        return this.connectedClients;
    }
}

export default new WebSocketService();
