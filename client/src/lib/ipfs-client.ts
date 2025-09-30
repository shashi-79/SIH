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

class IPFSClientManager {
  private client: IPFSHTTPClient | null = null;
  private isConnected: boolean = false;

  constructor() {
    this.initializeClient();
  }

  private initializeClient() {
    try {
      // Initialize IPFS client - can be configured for local node or remote service
      const ipfsUrl = import.meta.env.VITE_IPFS_URL || 'http://127.0.0.1:5001';
      
      this.client = create({
        url: ipfsUrl,
        timeout: 30000, // 30 second timeout
      });
      
      this.testConnection();
    } catch (error) {
      console.error('Failed to initialize IPFS client:', error);
      this.isConnected = false;
    }
  }

  private async testConnection() {
    if (!this.client) return;
    
    try {
      await this.client.id();
      this.isConnected = true;
      console.log('IPFS client connected successfully');
    } catch (error) {
      console.error('IPFS connection test failed:', error);
      this.isConnected = false;
    }
  }

  public getConnectionStatus(): boolean {
    return this.isConnected;
  }

  public async uploadFile(file: IPFSFile): Promise<IPFSUploadResult> {
    if (!this.client) {
      throw new Error('IPFS client not initialized');
    }

    if (!this.isConnected) {
      throw new Error('IPFS client not connected');
    }

    try {
      const result = await this.client.add(file);
      
      return {
        cid: result.cid.toString(),
        path: result.path,
        size: result.size,
      };
    } catch (error) {
      console.error('Failed to upload file to IPFS:', error);
      throw new Error(`IPFS upload failed: ${error}`);
    }
  }

  public async uploadMultipleFiles(files: IPFSFile[]): Promise<IPFSUploadResult[]> {
    if (!this.client) {
      throw new Error('IPFS client not initialized');
    }

    if (!this.isConnected) {
      throw new Error('IPFS client not connected');
    }

    try {
      const results: IPFSUploadResult[] = [];
      
      for await (const result of this.client.addAll(files)) {
        results.push({
          cid: result.cid.toString(),
          path: result.path,
          size: result.size,
        });
      }
      
      return results;
    } catch (error) {
      console.error('Failed to upload files to IPFS:', error);
      throw new Error(`IPFS batch upload failed: ${error}`);
    }
  }

  public async retrieveFile(cid: string): Promise<Uint8Array> {
    if (!this.client) {
      throw new Error('IPFS client not initialized');
    }

    if (!this.isConnected) {
      throw new Error('IPFS client not connected');
    }

    try {
      const chunks: Uint8Array[] = [];
      
      for await (const chunk of this.client.cat(cid)) {
        chunks.push(chunk);
      }
      
      // Concatenate all chunks
      const totalLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
      const result = new Uint8Array(totalLength);
      let offset = 0;
      
      for (const chunk of chunks) {
        result.set(chunk, offset);
        offset += chunk.length;
      }
      
      return result;
    } catch (error) {
      console.error('Failed to retrieve file from IPFS:', error);
      throw new Error(`IPFS retrieval failed: ${error}`);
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
    if (!this.client) {
      throw new Error('IPFS client not initialized');
    }

    try {
      await this.client.pin.add(cid);
      console.log(`Successfully pinned file: ${cid}`);
    } catch (error) {
      console.error('Failed to pin file:', error);
      throw new Error(`IPFS pin failed: ${error}`);
    }
  }

  public async unpinFile(cid: string): Promise<void> {
    if (!this.client) {
      throw new Error('IPFS client not initialized');
    }

    try {
      await this.client.pin.rm(cid);
      console.log(`Successfully unpinned file: ${cid}`);
    } catch (error) {
      console.error('Failed to unpin file:', error);
      throw new Error(`IPFS unpin failed: ${error}`);
    }
  }

  public async getNodeInfo() {
    if (!this.client) {
      throw new Error('IPFS client not initialized');
    }

    try {
      const id = await this.client.id();
      return {
        id: id.id,
        publicKey: id.publicKey,
        addresses: id.addresses,
        agentVersion: id.agentVersion,
        protocolVersion: id.protocolVersion,
      };
    } catch (error) {
      console.error('Failed to get IPFS node info:', error);
      throw new Error(`Failed to get node info: ${error}`);
    }
  }
}

// Export a singleton instance
export const ipfsClient = new IPFSClientManager();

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
    const result = await ipfsClient.uploadJSON(metadata);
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
    const result = await ipfsClient.uploadJSON(metadata);
    return result.cid;
  },

  // Upload area registration documents
  async uploadAreaDocuments(documents: {
    ownershipProof: any;
    baselineData: any;
    supportingDocuments: any[];
  }): Promise<string> {
    const result = await ipfsClient.uploadJSON(documents);
    await ipfsClient.pinFile(result.cid); // Pin important documents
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
    const result = await ipfsClient.uploadJSON(metadata);
    return result.cid;
  },
};