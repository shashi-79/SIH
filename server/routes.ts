import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { participantService } from "./participant-service";
import { 
  insertParticipantSchema, 
  insertConnectionSchema,
  insertAreaSchema,
  insertRequestSchema,
  insertCreditSchema,
  insertAiClaimSchema,
  connectionMetadataSchema
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Participant management routes
  app.get("/api/participants", async (req, res) => {
    try {
      const participants = await storage.getAllParticipants();
      res.json(participants);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch participants" });
    }
  });

  app.get("/api/participants/:id", async (req, res) => {
    try {
      const participant = await storage.getParticipant(req.params.id);
      if (!participant) {
        return res.status(404).json({ error: "Participant not found" });
      }
      res.json(participant);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch participant" });
    }
  });

  app.get("/api/participants/address/:address", async (req, res) => {
    try {
      const participant = await storage.getParticipantByAddress(req.params.address);
      if (!participant) {
        return res.status(404).json({ error: "Participant not found" });
      }
      res.json(participant);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch participant" });
    }
  });

  app.post("/api/participants", async (req, res) => {
    try {
      const validated = insertParticipantSchema.parse(req.body);
      const participant = await storage.createParticipant(validated);
      res.status(201).json(participant);
    } catch (error) {
      res.status(400).json({ error: "Invalid participant data", details: error });
    }
  });

  app.put("/api/participants/:id", async (req, res) => {
    try {
      const updates = insertParticipantSchema.partial().parse(req.body);
      const participant = await storage.updateParticipant(req.params.id, updates);
      if (!participant) {
        return res.status(404).json({ error: "Participant not found" });
      }
      res.json(participant);
    } catch (error) {
      res.status(400).json({ error: "Invalid update data", details: error });
    }
  });

  // Enhanced ParticipantAnnounce using dedicated service
  app.post("/api/participants/:id/announce", async (req, res) => {
    try {
      const connectionMetadata = connectionMetadataSchema.parse(req.body);
      const result = await participantService.announceParticipant(req.params.id, connectionMetadata);
      
      res.json({ 
        ...result,
        message: "Participant announced on-chain (simulated)"
      });
    } catch (error) {
      res.status(400).json({ error: "Failed to announce participant", details: error });
    }
  });

  // Update participant connection metadata
  app.put("/api/participants/:id/connection", async (req, res) => {
    try {
      const updates = connectionMetadataSchema.partial().parse(req.body);
      const result = await participantService.updateConnection(req.params.id, updates);
      
      res.json({
        ...result,
        message: "Connection metadata updated"
      });
    } catch (error) {
      res.status(400).json({ error: "Failed to update connection", details: error });
    }
  });

  // Connection management routes
  app.get("/api/connections", async (req, res) => {
    try {
      const connections = await storage.getAllConnections();
      res.json(connections);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch connections" });
    }
  });

  app.get("/api/connections/active", async (req, res) => {
    try {
      const activeConnections = await storage.getActiveConnections();
      res.json(activeConnections);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch active connections" });
    }
  });

  app.get("/api/connection/:participantId", async (req, res) => {
    try {
      const connection = await storage.getConnection(req.params.participantId);
      if (!connection) {
        return res.status(404).json({ error: "Connection not found" });
      }
      res.json(connection);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch connection" });
    }
  });

  app.post("/api/connections", async (req, res) => {
    try {
      const validated = insertConnectionSchema.parse(req.body);
      const connection = await storage.createConnection(validated);
      res.status(201).json(connection);
    } catch (error) {
      res.status(400).json({ error: "Invalid connection data", details: error });
    }
  });

  app.put("/api/connection/:participantId", async (req, res) => {
    try {
      const updates = insertConnectionSchema.partial().parse(req.body);
      const connection = await storage.updateConnection(req.params.participantId, updates);
      if (!connection) {
        return res.status(404).json({ error: "Connection not found" });
      }
      res.json(connection);
    } catch (error) {
      res.status(400).json({ error: "Invalid connection update", details: error });
    }
  });

  // Heartbeat endpoint for peer health monitoring
  app.post("/api/connection/:participantId/heartbeat", async (req, res) => {
    try {
      const updated = await storage.updateConnectionLastSeen(req.params.participantId);
      if (!updated) {
        return res.status(404).json({ error: "Connection not found" });
      }
      res.json({ message: "Heartbeat received", timestamp: new Date() });
    } catch (error) {
      res.status(500).json({ error: "Failed to update heartbeat" });
    }
  });

  // Enhanced Peer Discovery using service
  app.get("/api/discovery/participants", async (req, res) => {
    try {
      const discoveryData = await participantService.discoverParticipants();
      res.json(discoveryData);
    } catch (error) {
      res.status(500).json({ error: "Failed to discover participants" });
    }
  });

  // P2P Network Discovery simulation
  app.get("/api/discovery/p2p", async (req, res) => {
    try {
      const p2pData = await participantService.simulateP2PDiscovery();
      res.json(p2pData);
    } catch (error) {
      res.status(500).json({ error: "Failed to discover P2P network" });
    }
  });

  // Fetch connection metadata by CID (IPFS simulation)
  app.get("/api/connection-metadata/:cid", async (req, res) => {
    try {
      const metadata = await participantService.fetchConnectionMetadata(req.params.cid);
      if (!metadata) {
        return res.status(404).json({ error: "Connection metadata not found" });
      }
      res.json(metadata);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch connection metadata" });
    }
  });

  // Validate connection metadata integrity
  app.post("/api/validate/connection-metadata", async (req, res) => {
    try {
      const { cid, metadata } = req.body;
      const validatedMetadata = connectionMetadataSchema.parse(metadata);
      const isValid = await participantService.validateConnectionMetadata(cid, validatedMetadata);
      
      res.json({
        cid,
        metadata,
        isValid,
        validation: isValid ? "PASS" : "FAIL",
        timestamp: new Date()
      });
    } catch (error) {
      res.status(400).json({ error: "Connection metadata validation failed", details: error });
    }
  });

  // Get blockchain events for a participant
  app.get("/api/participants/:address/blockchain-events", async (req, res) => {
    try {
      const events = participantService.getBlockchainEvents(req.params.address);
      res.json(events);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch blockchain events" });
    }
  });

  // Initialize sample data for testing
  app.post("/api/init/sample-participants", async (req, res) => {
    try {
      await participantService.createSampleParticipants();
      const discoveryData = await participantService.discoverParticipants();
      
      res.json({
        message: "Sample participants created and announced",
        participants: discoveryData
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to create sample participants", details: error });
    }
  });

  // Peer payload endpoints for IPFS-style data exchange
  app.get("/api/request/:cid", async (req, res) => {
    try {
      // In real implementation, this would fetch from IPFS
      // For now, simulate with hash lookup
      const request = await storage.getRequestByRequestId(req.params.cid);
      if (!request) {
        return res.status(404).json({ error: "Request payload not found" });
      }
      
      // Simulate payload with mock geojson and metadata
      const payload = {
        requestId: request.requestId,
        requester: request.requester,
        geojson: {
          type: "Feature",
          geometry: {
            type: "Polygon",
            coordinates: [[[-74.0, 40.7], [-74.0, 40.8], [-73.9, 40.8], [-73.9, 40.7], [-74.0, 40.7]]]
          },
          properties: {
            name: "Sample Carbon Area",
            area_hectares: 100,
            land_use: "Forest"
          }
        },
        ownership_proof: "mock_ownership_document.pdf",
        images_cids: ["QmHash1", "QmHash2"],
        metadata: {
          submitted: request.createdAt,
          status: request.status
        }
      };
      
      res.json(payload);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch request payload" });
    }
  });

  app.get("/api/area/:areaId", async (req, res) => {
    try {
      const area = await storage.getAreaByAreaId(req.params.areaId);
      if (!area) {
        return res.status(404).json({ error: "Area not found" });
      }
      
      // Simulate area metadata and IPFS CIDs
      const areaData = {
        areaId: area.areaId,
        ownershipRoot: area.ownershipRoot,
        baselineHash: area.baselineHash,
        registrar: area.registrar,
        isVerified: area.isVerified,
        outputHash: area.outputHash,
        maxSupply: area.maxSupply,
        verifier: area.verifier,
        ipfs_metadata: {
          baseline_cid: "QmBaseline123",
          ownership_cid: "QmOwnership456",
          verification_cid: area.outputHash ? "QmVerify789" : null
        }
      };
      
      res.json(areaData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch area data" });
    }
  });

  app.get("/api/claims/:areaId", async (req, res) => {
    try {
      const claims = await storage.getAiClaimsByArea(req.params.areaId);
      res.json(claims);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch claims" });
    }
  });

  app.post("/api/claim", async (req, res) => {
    try {
      const validated = insertAiClaimSchema.parse(req.body);
      const claim = await storage.createAiClaim(validated);
      res.status(201).json(claim);
    } catch (error) {
      res.status(400).json({ error: "Invalid claim data", details: error });
    }
  });

  app.get("/api/credits/:owner", async (req, res) => {
    try {
      const credits = await storage.getCreditsByOwner(req.params.owner);
      res.json(credits);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch credits" });
    }
  });

  // Hash validation endpoints
  app.post("/api/validate/payload", async (req, res) => {
    try {
      const { hash, payload } = req.body;
      
      // Simple hash validation simulation
      const crypto = require("crypto");
      const computedHash = crypto.createHash("sha256")
        .update(JSON.stringify(payload))
        .digest("hex");
      
      const isValid = hash === computedHash;
      
      res.json({
        isValid,
        providedHash: hash,
        computedHash,
        payload: payload,
        validation: isValid ? "PASS" : "FAIL"
      });
    } catch (error) {
      res.status(400).json({ error: "Validation failed", details: error });
    }
  });

  // Areas routes
  app.get("/api/areas", async (req, res) => {
    try {
      const areas = await storage.getAllAreas();
      res.json(areas);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch areas" });
    }
  });

  app.post("/api/areas", async (req, res) => {
    try {
      const validated = insertAreaSchema.parse(req.body);
      const area = await storage.createArea(validated);
      res.status(201).json(area);
    } catch (error) {
      res.status(400).json({ error: "Invalid area data", details: error });
    }
  });

  // Requests routes
  app.get("/api/requests", async (req, res) => {
    try {
      const requests = await storage.getAllRequests();
      res.json(requests);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch requests" });
    }
  });

  app.post("/api/requests", async (req, res) => {
    try {
      const validated = insertRequestSchema.parse(req.body);
      const request = await storage.createRequest(validated);
      res.status(201).json(request);
    } catch (error) {
      res.status(400).json({ error: "Invalid request data", details: error });
    }
  });

  // Credits routes
  app.get("/api/credits", async (req, res) => {
    try {
      const credits = await storage.getAllCredits();
      res.json(credits);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch credits" });
    }
  });

  app.post("/api/credits", async (req, res) => {
    try {
      const validated = insertCreditSchema.parse(req.body);
      const credit = await storage.createCredit(validated);
      res.status(201).json(credit);
    } catch (error) {
      res.status(400).json({ error: "Invalid credit data", details: error });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
