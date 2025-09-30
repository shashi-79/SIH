import { create, type IPFSHTTPClient } from 'ipfs-http-client';

export interface IPFSFile {
  path: string;
  content: Uint8Array | string;
}

export interface IPFSUploadResult {
  cid: string;
  path: string;
  size: number;
}

class RobustIPFSClient {
  private client: IPFSHTTPClient | null = null;
  private isConnected: boolean = false;
  private endpoints: string[];
  private currentEndpointIndex: number = 0;

  constructor() {
    // Multiple IPFS endpoints for fallback
    this.endpoints = [
      import.meta.env.VITE_IPFS_URL || 'http://127.0.0.1:5001',
      'https://ipfs.infura.io:5001/api/v0',
      'https://api.pinata.cloud/ipfs',
    ].filter(Boolean);
    
    this.initializeClient();
  }

  private initializeClient() {
    // Don't fail initialization - defer connection to actual usage
    console.log('IPFS client initialized with endpoints:', this.endpoints);
  }

  private async createClientForEndpoint(endpointUrl: string): Promise<IPFSHTTPClient> {
    const client = create({
      url: endpointUrl,
      timeout: 30000,
    });

    // Test the connection
    try {
      await Promise.race([
        client.id(),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Timeout')), 5000)
        )
      ]);
      return client;
    } catch (error) {
      throw new Error(`IPFS endpoint ${endpointUrl} is not reachable: ${error}`);
    }
  }

  private async getWorkingClient(): Promise<IPFSHTTPClient> {
    // Try current client first
    if (this.client && this.isConnected) {
      return this.client;
    }

    // Try each endpoint until one works
    for (let i = 0; i < this.endpoints.length; i++) {
      const endpointIndex = (this.currentEndpointIndex + i) % this.endpoints.length;
      const endpoint = this.endpoints[endpointIndex];
      
      try {
        console.log(`Trying IPFS endpoint: ${endpoint}`);
        const client = await this.createClientForEndpoint(endpoint);
        
        this.client = client;
        this.isConnected = true;
        this.currentEndpointIndex = endpointIndex;
        
        console.log(`Connected to IPFS via: ${endpoint}`);
        return client;
      } catch (error) {
        console.warn(`IPFS endpoint failed: ${endpoint}`, error);
        continue;
      }
    }

    throw new Error('No working IPFS endpoints available');
  }

  public async getConnectionStatus(): Promise<{ connected: boolean; endpoint?: string }> {
    try {
      await this.getWorkingClient();
      return { 
        connected: true, 
        endpoint: this.endpoints[this.currentEndpointIndex] 
      };
    } catch (error) {
      return { connected: false };
    }
  }

  public async uploadFile(file: IPFSFile): Promise<IPFSUploadResult> {
    const client = await this.getWorkingClient();

    try {
      const result = await client.add(file);
      
      return {
        cid: result.cid.toString(),
        path: result.path,
        size: result.size,
      };
    } catch (error) {
      // Reset connection and try again with different endpoint
      this.isConnected = false;
      this.client = null;
      
      console.error('IPFS upload failed, trying different endpoint:', error);
      
      // Try once more with next endpoint
      try {
        const retryClient = await this.getWorkingClient();
        const result = await retryClient.add(file);
        
        return {
          cid: result.cid.toString(),
          path: result.path,
          size: result.size,
        };
      } catch (retryError) {
        throw new Error(`IPFS upload failed: ${retryError}`);
      }
    }
  }

  public async uploadMultipleFiles(files: IPFSFile[]): Promise<IPFSUploadResult[]> {
    const client = await this.getWorkingClient();

    try {
      const results: IPFSUploadResult[] = [];
      
      for await (const result of client.addAll(files)) {
        results.push({
          cid: result.cid.toString(),
          path: result.path,
          size: result.size,
        });
      }
      
      return results;
    } catch (error) {
      throw new Error(`IPFS batch upload failed: ${error}`);
    }
  }

  public async retrieveFile(cid: string): Promise<Uint8Array> {
    // Try via API first, fallback to public gateway
    try {
      const client = await this.getWorkingClient();
      const chunks: Uint8Array[] = [];
      
      for await (const chunk of client.cat(cid)) {
        chunks.push(chunk);
      }
      
      const totalLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
      const result = new Uint8Array(totalLength);
      let offset = 0;
      
      for (const chunk of chunks) {
        result.set(chunk, offset);
        offset += chunk.length;
      }
      
      return result;
    } catch (error) {
      console.warn('IPFS API retrieval failed, trying public gateway:', error);
      
      // Fallback to public gateway
      try {
        const response = await fetch(`https://ipfs.io/ipfs/${cid}`);
        
        if (!response.ok) {
          throw new Error(`Gateway request failed: ${response.status}`);
        }
        
        const arrayBuffer = await response.arrayBuffer();
        return new Uint8Array(arrayBuffer);
      } catch (gatewayError) {
        throw new Error(`IPFS retrieval failed via both API and gateway: ${gatewayError}`);
      }
    }
  }

  public async retrieveFileAsText(cid: string): Promise<string> {
    const data = await this.retrieveFile(cid);
    return new TextDecoder().decode(data);
  }

  public async uploadJSON(data: any): Promise<IPFSUploadResult> {
    const jsonString = JSON.stringify(data, null, 2);
    const file: IPFSFile = {
      path: 'data.json',
      content: jsonString,
    };
    
    return await this.uploadFile(file);
  }

  public async retrieveJSON(cid: string): Promise<any> {
    const jsonString = await this.retrieveFileAsText(cid);
    return JSON.parse(jsonString);
  }

  public async pinFile(cid: string): Promise<void> {
    try {
      const client = await this.getWorkingClient();
      await client.pin.add(cid);
      console.log(`Successfully pinned file: ${cid}`);
    } catch (error) {
      // Pinning failure is not critical for basic functionality
      console.warn('Failed to pin file (continuing anyway):', error);
    }
  }
}

// Export a singleton instance
export const robustIPFSClient = new RobustIPFSClient();

// Utility functions for common blockchain operations
export const blockchainIPFS = {
  // Upload document metadata for blockchain anchoring
  async uploadDocumentMetadata(metadata: {
    title: string;
    description: string;
    timestamp: number;
    hash: string;
    [key: string]: any;
  }): Promise<string> {
    const result = await robustIPFSClient.uploadJSON(metadata);
    return result.cid;
  },

  // Upload participant connection metadata
  async uploadConnectionMetadata(metadata: {
    role: string;
    publicKey: string;
    endpoints: string[];
    capabilities: string[];
    timestamp: number;
  }): Promise<string> {
    const result = await robustIPFSClient.uploadJSON(metadata);
    return result.cid;
  },

  // Upload area registration documents
  async uploadAreaDocuments(documents: {
    ownershipProof: any;
    baselineData: any;
    supportingDocuments: any[];
  }): Promise<string> {
    const result = await robustIPFSClient.uploadJSON(documents);
    await robustIPFSClient.pinFile(result.cid); // Pin important documents
    return result.cid;
  },

  // Upload credit token metadata
  async uploadCreditMetadata(metadata: {
    name: string;
    description: string;
    image?: string;
    areaId: string;
    issueDate: number;
    expiryDate: number;
    attributes: any[];
  }): Promise<string> {
    const result = await robustIPFSClient.uploadJSON(metadata);
    return result.cid;
  },
};