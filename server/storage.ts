import { 
  type User, 
  type InsertUser,
  type Participant,
  type InsertParticipant,
  type Connection,
  type InsertConnection,
  type Area,
  type InsertArea,
  type Request,
  type InsertRequest,
  type Credit,
  type InsertCredit,
  type AiClaim,
  type InsertAiClaim
} from "@shared/schema";
import { randomUUID } from "crypto";

// Storage interface for all decentralized carbon credit operations
export interface IStorage {
  // User management (legacy)
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Participant management
  getParticipant(id: string): Promise<Participant | undefined>;
  getParticipantByAddress(address: string): Promise<Participant | undefined>;
  getAllParticipants(): Promise<Participant[]>;
  createParticipant(participant: InsertParticipant): Promise<Participant>;
  updateParticipant(id: string, updates: Partial<InsertParticipant>): Promise<Participant | undefined>;
  deleteParticipant(id: string): Promise<boolean>;
  
  // Connection metadata management
  getConnection(participantId: string): Promise<Connection | undefined>;
  getAllConnections(): Promise<Connection[]>;
  getActiveConnections(): Promise<Connection[]>;
  createConnection(connection: InsertConnection): Promise<Connection>;
  updateConnection(participantId: string, updates: Partial<InsertConnection>): Promise<Connection | undefined>;
  updateConnectionLastSeen(participantId: string): Promise<boolean>;
  deleteConnection(participantId: string): Promise<boolean>;
  
  // Area management
  getArea(id: string): Promise<Area | undefined>;
  getAreaByAreaId(areaId: string): Promise<Area | undefined>;
  getAllAreas(): Promise<Area[]>;
  getAreasByRegistrar(registrar: string): Promise<Area[]>;
  createArea(area: InsertArea): Promise<Area>;
  updateArea(id: string, updates: Partial<InsertArea>): Promise<Area | undefined>;
  
  // Request management
  getRequest(id: string): Promise<Request | undefined>;
  getRequestByRequestId(requestId: string): Promise<Request | undefined>;
  getAllRequests(): Promise<Request[]>;
  getRequestsByRequester(requester: string): Promise<Request[]>;
  createRequest(request: InsertRequest): Promise<Request>;
  updateRequest(id: string, updates: Partial<InsertRequest>): Promise<Request | undefined>;
  
  // Credit management
  getCredit(id: string): Promise<Credit | undefined>;
  getCreditByTokenId(tokenId: string): Promise<Credit | undefined>;
  getAllCredits(): Promise<Credit[]>;
  getCreditsByOwner(owner: string): Promise<Credit[]>;
  getCreditsByArea(areaId: string): Promise<Credit[]>;
  createCredit(credit: InsertCredit): Promise<Credit>;
  updateCredit(id: string, updates: Partial<InsertCredit>): Promise<Credit | undefined>;
  
  // AI Claims management
  getAiClaim(id: string): Promise<AiClaim | undefined>;
  getAllAiClaims(): Promise<AiClaim[]>;
  getAiClaimsByArea(areaId: string): Promise<AiClaim[]>;
  getAiClaimsByVerifier(verifier: string): Promise<AiClaim[]>;
  createAiClaim(claim: InsertAiClaim): Promise<AiClaim>;
  updateAiClaim(id: string, updates: Partial<InsertAiClaim>): Promise<AiClaim | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private participants: Map<string, Participant>;
  private connections: Map<string, Connection>;
  private areas: Map<string, Area>;
  private requests: Map<string, Request>;
  private credits: Map<string, Credit>;
  private aiClaims: Map<string, AiClaim>;

  constructor() {
    this.users = new Map();
    this.participants = new Map();
    this.connections = new Map();
    this.areas = new Map();
    this.requests = new Map();
    this.credits = new Map();
    this.aiClaims = new Map();
  }

  // User management (legacy)
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Participant management
  async getParticipant(id: string): Promise<Participant | undefined> {
    return this.participants.get(id);
  }

  async getParticipantByAddress(address: string): Promise<Participant | undefined> {
    return Array.from(this.participants.values()).find(
      (participant) => participant.address === address,
    );
  }

  async getAllParticipants(): Promise<Participant[]> {
    return Array.from(this.participants.values());
  }

  async createParticipant(insertParticipant: InsertParticipant): Promise<Participant> {
    const id = randomUUID();
    const participant: Participant = { 
      ...insertParticipant, 
      id,
      connectionCid: insertParticipant.connectionCid ?? null,
      isActive: insertParticipant.isActive ?? true,
      createdAt: new Date()
    };
    this.participants.set(id, participant);
    return participant;
  }

  async updateParticipant(id: string, updates: Partial<InsertParticipant>): Promise<Participant | undefined> {
    const existing = this.participants.get(id);
    if (!existing) return undefined;

    const updated: Participant = { ...existing, ...updates };
    this.participants.set(id, updated);
    return updated;
  }

  async deleteParticipant(id: string): Promise<boolean> {
    return this.participants.delete(id);
  }

  // Connection metadata management
  async getConnection(participantId: string): Promise<Connection | undefined> {
    return Array.from(this.connections.values()).find(
      (conn) => conn.participantId === participantId,
    );
  }

  async getAllConnections(): Promise<Connection[]> {
    return Array.from(this.connections.values());
  }

  async getActiveConnections(): Promise<Connection[]> {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    return Array.from(this.connections.values()).filter(
      (conn) => conn.lastSeen && conn.lastSeen > fiveMinutesAgo,
    );
  }

  async createConnection(insertConnection: InsertConnection): Promise<Connection> {
    const id = randomUUID();
    const connection: Connection = { 
      ...insertConnection, 
      id,
      multiaddrs: insertConnection.multiaddrs || null,
      httpEndpoints: insertConnection.httpEndpoints || null,
      capabilities: insertConnection.capabilities || null,
      lastSeen: new Date()
    };
    this.connections.set(id, connection);
    return connection;
  }

  async updateConnection(participantId: string, updates: Partial<InsertConnection>): Promise<Connection | undefined> {
    const existing = Array.from(this.connections.entries()).find(
      ([_, conn]) => conn.participantId === participantId,
    );
    if (!existing) return undefined;

    const [id, conn] = existing;
    const updated: Connection = { ...conn, ...updates, lastSeen: new Date() };
    this.connections.set(id, updated);
    return updated;
  }

  async updateConnectionLastSeen(participantId: string): Promise<boolean> {
    const existing = Array.from(this.connections.entries()).find(
      ([_, conn]) => conn.participantId === participantId,
    );
    if (!existing) return false;

    const [id, conn] = existing;
    const updated: Connection = { ...conn, lastSeen: new Date() };
    this.connections.set(id, updated);
    return true;
  }

  async deleteConnection(participantId: string): Promise<boolean> {
    const existing = Array.from(this.connections.entries()).find(
      ([_, conn]) => conn.participantId === participantId,
    );
    if (!existing) return false;

    const [id] = existing;
    return this.connections.delete(id);
  }

  // Area management
  async getArea(id: string): Promise<Area | undefined> {
    return this.areas.get(id);
  }

  async getAreaByAreaId(areaId: string): Promise<Area | undefined> {
    return Array.from(this.areas.values()).find(
      (area) => area.areaId === areaId,
    );
  }

  async getAllAreas(): Promise<Area[]> {
    return Array.from(this.areas.values());
  }

  async getAreasByRegistrar(registrar: string): Promise<Area[]> {
    return Array.from(this.areas.values()).filter(
      (area) => area.registrar === registrar,
    );
  }

  async createArea(insertArea: InsertArea): Promise<Area> {
    const id = randomUUID();
    const area: Area = { 
      ...insertArea, 
      id,
      isVerified: insertArea.isVerified || false,
      outputHash: insertArea.outputHash || null,
      maxSupply: insertArea.maxSupply || null,
      verifier: insertArea.verifier || null,
      createdAt: new Date()
    };
    this.areas.set(id, area);
    return area;
  }

  async updateArea(id: string, updates: Partial<InsertArea>): Promise<Area | undefined> {
    const existing = this.areas.get(id);
    if (!existing) return undefined;

    const updated: Area = { ...existing, ...updates };
    this.areas.set(id, updated);
    return updated;
  }

  // Request management
  async getRequest(id: string): Promise<Request | undefined> {
    return this.requests.get(id);
  }

  async getRequestByRequestId(requestId: string): Promise<Request | undefined> {
    return Array.from(this.requests.values()).find(
      (request) => request.requestId === requestId,
    );
  }

  async getAllRequests(): Promise<Request[]> {
    return Array.from(this.requests.values());
  }

  async getRequestsByRequester(requester: string): Promise<Request[]> {
    return Array.from(this.requests.values()).filter(
      (request) => request.requester === requester,
    );
  }

  async createRequest(insertRequest: InsertRequest): Promise<Request> {
    const id = randomUUID();
    const request: Request = { 
      ...insertRequest, 
      id,
      status: insertRequest.status || "pending",
      ipfsCid: insertRequest.ipfsCid || null,
      createdAt: new Date()
    };
    this.requests.set(id, request);
    return request;
  }

  async updateRequest(id: string, updates: Partial<InsertRequest>): Promise<Request | undefined> {
    const existing = this.requests.get(id);
    if (!existing) return undefined;

    const updated: Request = { ...existing, ...updates };
    this.requests.set(id, updated);
    return updated;
  }

  // Credit management
  async getCredit(id: string): Promise<Credit | undefined> {
    return this.credits.get(id);
  }

  async getCreditByTokenId(tokenId: string): Promise<Credit | undefined> {
    return Array.from(this.credits.values()).find(
      (credit) => credit.tokenId === tokenId,
    );
  }

  async getAllCredits(): Promise<Credit[]> {
    return Array.from(this.credits.values());
  }

  async getCreditsByOwner(owner: string): Promise<Credit[]> {
    return Array.from(this.credits.values()).filter(
      (credit) => credit.owner === owner,
    );
  }

  async getCreditsByArea(areaId: string): Promise<Credit[]> {
    return Array.from(this.credits.values()).filter(
      (credit) => credit.areaId === areaId,
    );
  }

  async createCredit(insertCredit: InsertCredit): Promise<Credit> {
    const id = randomUUID();
    const credit: Credit = { 
      ...insertCredit, 
      id,
      isExpired: insertCredit.isExpired || false,
      tokenUri: insertCredit.tokenUri || null,
      createdAt: new Date()
    };
    this.credits.set(id, credit);
    return credit;
  }

  async updateCredit(id: string, updates: Partial<InsertCredit>): Promise<Credit | undefined> {
    const existing = this.credits.get(id);
    if (!existing) return undefined;

    const updated: Credit = { ...existing, ...updates };
    this.credits.set(id, updated);
    return updated;
  }

  // AI Claims management
  async getAiClaim(id: string): Promise<AiClaim | undefined> {
    return this.aiClaims.get(id);
  }

  async getAllAiClaims(): Promise<AiClaim[]> {
    return Array.from(this.aiClaims.values());
  }

  async getAiClaimsByArea(areaId: string): Promise<AiClaim[]> {
    return Array.from(this.aiClaims.values()).filter(
      (claim) => claim.areaId === areaId,
    );
  }

  async getAiClaimsByVerifier(verifier: string): Promise<AiClaim[]> {
    return Array.from(this.aiClaims.values()).filter(
      (claim) => claim.verifier === verifier,
    );
  }

  async createAiClaim(insertAiClaim: InsertAiClaim): Promise<AiClaim> {
    const id = randomUUID();
    const aiClaim: AiClaim = { 
      ...insertAiClaim, 
      id,
      claimData: insertAiClaim.claimData || null,
      consensusReached: insertAiClaim.consensusReached || false,
      createdAt: new Date()
    };
    this.aiClaims.set(id, aiClaim);
    return aiClaim;
  }

  async updateAiClaim(id: string, updates: Partial<InsertAiClaim>): Promise<AiClaim | undefined> {
    const existing = this.aiClaims.get(id);
    if (!existing) return undefined;

    const updated: AiClaim = { ...existing, ...updates };
    this.aiClaims.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
