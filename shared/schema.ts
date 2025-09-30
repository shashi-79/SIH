import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Participants in the system
export const participants = pgTable("participants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  address: text("address").notNull().unique(), // Ethereum address
  role: text("role").notNull(), // USER, AUTH0, AUTH1, AUTH2, AUTH3, AUTH4
  publicKey: text("public_key").notNull(),
  connectionCid: text("connection_cid"), // IPFS CID for connection metadata
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Carbon area registration requests
export const requests = pgTable("requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requestId: text("request_id").notNull().unique(), // On-chain request ID
  requester: text("requester").notNull(), // Ethereum address
  requestHash: text("request_hash").notNull(), // Keccak256 hash of request payload
  ipfsCid: text("ipfs_cid"), // IPFS CID of full request data
  status: text("status").default("pending"), // pending, approved, rejected
  createdAt: timestamp("created_at").defaultNow(),
});

// Registered carbon areas
export const areas = pgTable("areas", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  areaId: text("area_id").notNull().unique(), // On-chain area ID
  ownershipRoot: text("ownership_root").notNull(), // Merkle root of ownership proof
  baselineHash: text("baseline_hash").notNull(), // Hash of baseline data
  registrar: text("registrar").notNull(), // AUTH1 address who registered
  isVerified: boolean("is_verified").default(false),
  outputHash: text("output_hash"), // AI verification output hash
  maxSupply: integer("max_supply"), // Maximum credits that can be issued
  verifier: text("verifier"), // AUTH2 address who verified
  createdAt: timestamp("created_at").defaultNow(),
});

// Issued carbon credits
export const credits = pgTable("credits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tokenId: text("token_id").notNull().unique(), // On-chain token ID
  areaId: text("area_id").notNull(), // Reference to area
  owner: text("owner").notNull(), // Current owner address
  isGC: boolean("is_gc").notNull(), // Green Credit vs Carbon Credit
  issueTime: timestamp("issue_time").notNull(),
  expiryTime: timestamp("expiry_time").notNull(),
  issueYear: integer("issue_year").notNull(),
  isExpired: boolean("is_expired").default(false),
  tokenUri: text("token_uri"), // IPFS CID of metadata
  createdAt: timestamp("created_at").defaultNow(),
});

// AI verification claims (off-chain storage)
export const aiClaims = pgTable("ai_claims", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  areaId: text("area_id").notNull(),
  verifier: text("verifier").notNull(), // AUTH2 address
  claimHash: text("claim_hash").notNull(),
  signature: text("signature").notNull(),
  claimData: jsonb("claim_data"), // Dummy AI output
  consensusReached: boolean("consensus_reached").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Connection metadata for participant discovery
export const connections = pgTable("connections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  participantId: text("participant_id").notNull(),
  peerId: text("peer_id").notNull(), // IPFS/libp2p peer ID
  multiaddrs: text("multiaddrs").array(), // Network addresses
  httpEndpoints: text("http_endpoints").array(), // HTTP API endpoints
  capabilities: text("capabilities").array(), // What this node can do
  lastSeen: timestamp("last_seen").defaultNow(),
});

// Schema exports for frontend/backend use
export const insertParticipantSchema = createInsertSchema(participants).omit({
  id: true,
  createdAt: true,
});

export const insertRequestSchema = createInsertSchema(requests).omit({
  id: true,
  createdAt: true,
});

export const insertAreaSchema = createInsertSchema(areas).omit({
  id: true,
  createdAt: true,
});

export const insertCreditSchema = createInsertSchema(credits).omit({
  id: true,
  createdAt: true,
});

export const insertAiClaimSchema = createInsertSchema(aiClaims).omit({
  id: true,
  createdAt: true,
});

export const insertConnectionSchema = createInsertSchema(connections).omit({
  id: true,
});

// Type exports
export type InsertParticipant = z.infer<typeof insertParticipantSchema>;
export type InsertRequest = z.infer<typeof insertRequestSchema>;
export type InsertArea = z.infer<typeof insertAreaSchema>;
export type InsertCredit = z.infer<typeof insertCreditSchema>;
export type InsertAiClaim = z.infer<typeof insertAiClaimSchema>;
export type InsertConnection = z.infer<typeof insertConnectionSchema>;

export type Participant = typeof participants.$inferSelect;
export type Request = typeof requests.$inferSelect;
export type Area = typeof areas.$inferSelect;
export type Credit = typeof credits.$inferSelect;
export type AiClaim = typeof aiClaims.$inferSelect;
export type Connection = typeof connections.$inferSelect;

// Legacy user schema for compatibility
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Connection metadata schema for participant announcements
export const connectionMetadataSchema = z.object({
  peerId: z.string().min(1, "PeerID is required"),
  multiaddrs: z.array(z.string()).min(1, "At least one multiaddr is required"),
  httpEndpoints: z.array(z.string()).min(1, "At least one HTTP endpoint is required"),
  role: z.enum(["USER", "AUTH0", "AUTH1", "AUTH2", "AUTH3", "AUTH4", "MANAGER"]),
  capabilities: z.array(z.string()),
  publicKey: z.string().min(1, "Public key is required"),
  timestamp: z.number()
});

export type ConnectionMetadata = z.infer<typeof connectionMetadataSchema>;