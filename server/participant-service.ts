import { storage } from "./storage";
import { createHash, randomBytes } from "crypto";
import { randomUUID } from "crypto";
import { type ConnectionMetadata } from "@shared/schema";

export interface BlockchainEvent {
  event: string;
  participantId: string;
  address: string;
  role: string;
  publicKey: string;
  connectionCid: string;
  timestamp: Date;
  blockNumber?: number;
  transactionHash?: string;
}

class ParticipantService {
  private blockchainEvents: Map<string, BlockchainEvent[]> = new Map();
  private connectionMetadataCache: Map<string, ConnectionMetadata> = new Map();

  // Simulate blockchain ParticipantAnnounce
  async announceParticipant(
    participantId: string,
    connectionMetadata: ConnectionMetadata
  ): Promise<{ participant: any; blockchainEvent: BlockchainEvent; status: string }> {
    try {
      // Pre-announcement validation
      await this.validateAnnouncementRequest(participantId, connectionMetadata);

      // 1. Generate IPFS CID simulation (hash of connection metadata)
      const connectionCid = this.generateCid(connectionMetadata);
      
      // 2. Cache the connection metadata
      this.connectionMetadataCache.set(connectionCid, connectionMetadata);

      // 3. Update participant with connection CID
      const participant = await storage.updateParticipant(participantId, {
        connectionCid,
        role: connectionMetadata.role,
        publicKey: connectionMetadata.publicKey,
        isActive: true
      });

      if (!participant) {
        throw new Error(`Participant '${participantId}' could not be updated during announcement process`);
      }

      // 4. Create or update connection record
      await this.updateConnectionRecord(participantId, connectionMetadata);

      // 5. Simulate blockchain event emission
      const blockchainEvent: BlockchainEvent = {
        event: "ParticipantAnnounced",
        participantId: participant.id,
        address: participant.address,
        role: participant.role,
        publicKey: participant.publicKey,
        connectionCid,
        timestamp: new Date(),
        blockNumber: this.generateMockBlockNumber(),
        transactionHash: this.generateMockTxHash()
      };

      // 6. Store blockchain event
      this.storeBlockchainEvent(participant.address, blockchainEvent);

      return { 
        participant, 
        blockchainEvent,
        status: 'announced'
      };
    } catch (error) {
      console.error(`Announcement failed for participant ${participantId}:`, error);
      
      // Provide specific error messages
      if (error instanceof Error) {
        throw new Error(`Announcement failed: ${error.message}`);
      }
      
      throw new Error(`Unknown error occurred while announcing participant '${participantId}'`);
    }
  }

  // Update participant connection information
  async updateConnection(
    participantId: string,
    updates: Partial<ConnectionMetadata>
  ): Promise<any> {
    try {
      const participant = await storage.getParticipant(participantId);
      if (!participant) {
        throw new Error(`Participant '${participantId}' not found. Please ensure the participant exists before updating connection.`);
      }
      
      const currentMetadata = participant.connectionCid ? 
        this.connectionMetadataCache.get(participant.connectionCid) : null;

      if (!currentMetadata) {
        throw new Error(`No existing connection metadata found for participant '${participantId}'. Please announce the participant first.`);
      }

      // Validate updates
      this.validateConnectionUpdates(updates);
      
      const updatedMetadata: ConnectionMetadata = {
        peerId: updates.peerId || currentMetadata.peerId,
        multiaddrs: updates.multiaddrs || currentMetadata.multiaddrs,
        httpEndpoints: updates.httpEndpoints || currentMetadata.httpEndpoints,
        role: updates.role || currentMetadata.role,
        capabilities: updates.capabilities || currentMetadata.capabilities,
        publicKey: updates.publicKey || currentMetadata.publicKey,
        timestamp: Date.now()
      };

      // Generate new CID for updated metadata
      const newConnectionCid = this.generateCid(updatedMetadata);
      this.connectionMetadataCache.set(newConnectionCid, updatedMetadata);

      // Update participant with new connection CID and metadata fields if changed
      const participantUpdates: any = {
        connectionCid: newConnectionCid
      };
      
      if (updates.role && updates.role !== currentMetadata.role) {
        participantUpdates.role = updates.role;
      }
      if (updates.publicKey && updates.publicKey !== currentMetadata.publicKey) {
        participantUpdates.publicKey = updates.publicKey;
      }
      
      const updatedParticipant = await storage.updateParticipant(participantId, participantUpdates);

      // Update connection record
      await this.updateConnectionRecord(participantId, updatedMetadata);

      // Emit blockchain event for connection update
      const blockchainEvent: BlockchainEvent = {
        event: "ConnectionUpdated",
        participantId: participant.id,
        address: participant.address,
        role: participant.role,
        publicKey: participant.publicKey,
        connectionCid: newConnectionCid,
        timestamp: new Date(),
        blockNumber: this.generateMockBlockNumber(),
        transactionHash: this.generateMockTxHash()
      };
      
      this.storeBlockchainEvent(participant.address, blockchainEvent);

      return { 
        participant: updatedParticipant, 
        updatedMetadata, 
        newConnectionCid, 
        blockchainEvent,
        status: 'updated'
      };
    } catch (error) {
      console.error(`Connection update failed for participant ${participantId}:`, error);
      
      if (error instanceof Error) {
        throw new Error(`Connection update failed: ${error.message}`);
      }
      
      throw new Error(`Unknown error occurred while updating connection for participant '${participantId}'`);
    }
  }

  // Discover participants by reading "blockchain" events
  async discoverParticipants(): Promise<any[]> {
    try {
      const participants = await storage.getAllParticipants();
      const connections = await storage.getActiveConnections();
      
      const discoveryData = await Promise.all(
        participants
          .filter(p => p.isActive && p.connectionCid)
          .map(async (participant) => {
            const connection = connections.find(c => c.participantId === participant.id);
            const metadata = participant.connectionCid ? 
              this.connectionMetadataCache.get(participant.connectionCid) : null;
            
            // Get blockchain events for this participant
            const events = this.getBlockchainEvents(participant.address);
            
            return {
              participantId: participant.id,
              address: participant.address,
              role: participant.role,
              publicKey: participant.publicKey,
              connectionCid: participant.connectionCid,
              connection: connection || null,
              metadata: metadata || null,
              isOnline: connection ? true : false,
              lastSeen: connection?.lastSeen,
              blockchainEvents: events,
              peerHealth: this.calculatePeerHealth(connection)
            };
          })
      );

      return discoveryData;
    } catch (error) {
      throw new Error(`Failed to discover participants: ${error}`);
    }
  }

  // Fetch connection metadata by CID (simulate IPFS fetch)
  async fetchConnectionMetadata(cid: string): Promise<ConnectionMetadata | null> {
    return this.connectionMetadataCache.get(cid) || null;
  }

  // Validate connection metadata integrity
  async validateConnectionMetadata(cid: string, metadata: ConnectionMetadata): Promise<boolean> {
    const computedCid = this.generateCid(metadata);
    return cid === computedCid;
  }

  // Get all blockchain events for a participant
  getBlockchainEvents(address: string): BlockchainEvent[] {
    return this.blockchainEvents.get(address) || [];
  }

  // Helper: Update connection record in storage
  private async updateConnectionRecord(participantId: string, metadata: ConnectionMetadata) {
    const existingConnection = await storage.getConnection(participantId);
    
    if (existingConnection) {
      await storage.updateConnection(participantId, {
        peerId: metadata.peerId,
        multiaddrs: metadata.multiaddrs,
        httpEndpoints: metadata.httpEndpoints,
        capabilities: metadata.capabilities
      });
    } else {
      await storage.createConnection({
        participantId,
        peerId: metadata.peerId,
        multiaddrs: metadata.multiaddrs,
        httpEndpoints: metadata.httpEndpoints,
        capabilities: metadata.capabilities
      });
    }
  }

  // Helper: Generate mock IPFS CID
  private generateCid(data: any): string {
    // Canonicalize JSON to ensure consistent hashing
    const canonicalJson = JSON.stringify(data, Object.keys(data).sort());
    const hash = createHash("sha256")
      .update(canonicalJson)
      .digest("hex");
    return `Qm${hash.substring(0, 44)}`;
  }

  // Helper: Generate mock blockchain block number
  private generateMockBlockNumber(): number {
    return Math.floor(Math.random() * 1000000) + 18000000; // Simulate recent block
  }

  // Helper: Generate mock transaction hash
  private generateMockTxHash(): string {
    return "0x" + randomBytes(32).toString("hex");
  }

  // Helper: Store blockchain event
  private storeBlockchainEvent(address: string, event: BlockchainEvent) {
    if (!this.blockchainEvents.has(address)) {
      this.blockchainEvents.set(address, []);
    }
    this.blockchainEvents.get(address)!.push(event);
  }

  // Helper: Calculate peer health score
  private calculatePeerHealth(connection: any): string {
    if (!connection || !connection.lastSeen) {
      return "offline";
    }
    
    const now = new Date();
    const lastSeen = new Date(connection.lastSeen);
    const minutesAgo = (now.getTime() - lastSeen.getTime()) / (1000 * 60);
    
    if (minutesAgo < 1) return "excellent";
    if (minutesAgo < 5) return "good";
    if (minutesAgo < 15) return "fair";
    return "poor";
  }

  // Helper: Validate announcement request
  private async validateAnnouncementRequest(participantId: string, metadata: ConnectionMetadata): Promise<void> {
    // Check if participant exists
    const existingParticipant = await storage.getParticipant(participantId);
    if (!existingParticipant) {
      throw new Error(`Participant with ID '${participantId}' does not exist. Please register the participant first.`);
    }

    // Validate peer ID format
    if (!metadata.peerId || !metadata.peerId.startsWith('12D3KooW')) {
      throw new Error("Invalid Peer ID format. Peer ID must start with '12D3KooW'");
    }

    // Validate multiaddresses
    if (!metadata.multiaddrs || metadata.multiaddrs.length === 0) {
      throw new Error("At least one multiaddress is required for announcement");
    }

    // Validate HTTP endpoints
    if (!metadata.httpEndpoints || metadata.httpEndpoints.length === 0) {
      throw new Error("At least one HTTP endpoint is required for announcement");
    }

    // Validate HTTP endpoint formats
    const urlRegex = /^https?:\/\/.+/;
    for (const endpoint of metadata.httpEndpoints) {
      if (!urlRegex.test(endpoint)) {
        throw new Error(`Invalid HTTP endpoint format: '${endpoint}'. Must be a valid HTTP/HTTPS URL.`);
      }
    }

    // Validate public key format
    if (!metadata.publicKey || !metadata.publicKey.startsWith('0x')) {
      throw new Error("Invalid public key format. Public key must start with '0x'");
    }

    // Validate role
    const validRoles = ['USER', 'AUTH0', 'AUTH1', 'AUTH2', 'AUTH3', 'AUTH4', 'MANAGER'];
    if (!validRoles.includes(metadata.role)) {
      throw new Error(`Invalid role '${metadata.role}'. Must be one of: ${validRoles.join(', ')}`);
    }

    // Check if participant is already announced (optional warning)
    if (existingParticipant.connectionCid) {
      console.warn(`Participant '${participantId}' is already announced. This will update their announcement.`);
    }
  }

  // Helper: Validate connection updates
  private validateConnectionUpdates(updates: Partial<ConnectionMetadata>): void {
    // Validate peer ID if provided
    if (updates.peerId && !updates.peerId.startsWith('12D3KooW')) {
      throw new Error("Invalid Peer ID format. Peer ID must start with '12D3KooW'");
    }

    // Validate HTTP endpoints if provided
    if (updates.httpEndpoints) {
      const urlRegex = /^https?:\/\/.+/;
      for (const endpoint of updates.httpEndpoints) {
        if (!urlRegex.test(endpoint)) {
          throw new Error(`Invalid HTTP endpoint format: '${endpoint}'. Must be a valid HTTP/HTTPS URL.`);
        }
      }
    }

    // Validate public key if provided
    if (updates.publicKey && !updates.publicKey.startsWith('0x')) {
      throw new Error("Invalid public key format. Public key must start with '0x'");
    }

    // Validate role if provided
    if (updates.role) {
      const validRoles = ['USER', 'AUTH0', 'AUTH1', 'AUTH2', 'AUTH3', 'AUTH4', 'MANAGER'];
      if (!validRoles.includes(updates.role)) {
        throw new Error(`Invalid role '${updates.role}'. Must be one of: ${validRoles.join(', ')}`);
      }
    }
  }

  // Simulate discovering peers through P2P network
  async simulateP2PDiscovery(): Promise<any[]> {
    // In real implementation, this would use libp2p/IPFS discovery
    const participants = await this.discoverParticipants();
    
    // Simulate network topology and connection discovery
    return participants.map(p => ({
      ...p,
      discoveryMethod: "blockchain",
      networkLatency: Math.floor(Math.random() * 100) + 10, // ms
      supportsPeer: p.metadata?.capabilities?.includes("peer") || false,
      supportsIpfs: p.metadata?.capabilities?.includes("ipfs") || false
    }));
  }

  // Create sample participants for testing
  async createSampleParticipants(): Promise<void> {
    const sampleData = [
      {
        address: "0x742d35Cc6635C0532925a3b8D44b1c8f7D3e8CF1",
        role: "AUTH1",
        publicKey: "0x04f1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3",
        capabilities: ["register", "verify", "ipfs", "peer"]
      },
      {
        address: "0x123456789abcdef123456789abcdef123456789a",
        role: "AUTH2", 
        publicKey: "0x04a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3",
        capabilities: ["verify", "issue", "consensus", "ipfs", "peer"]
      },
      {
        address: "0x987654321fedcba987654321fedcba9876543210",
        role: "AUTH3",
        publicKey: "0x04b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3",
        capabilities: ["convert", "manage", "ipfs", "peer"]
      }
    ];

    for (const data of sampleData) {
      // Create participant
      const participant = await storage.createParticipant(data);
      
      // Create connection metadata
      const connectionMetadata: ConnectionMetadata = {
        peerId: `12D3KooW${randomUUID().replace(/-/g, '').substring(0, 40)}`,
        multiaddrs: [`/ip4/127.0.0.1/tcp/${5000 + Math.floor(Math.random() * 1000)}/p2p/...`],
        httpEndpoints: [`http://localhost:${3000 + Math.floor(Math.random() * 100)}/api`],
        role: data.role as any,
        capabilities: data.capabilities,
        publicKey: data.publicKey,
        timestamp: Date.now()
      };

      // Announce participant
      await this.announceParticipant(participant.id, connectionMetadata);
    }
  }
}

export const participantService = new ParticipantService();