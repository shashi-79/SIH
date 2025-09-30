import { watchContractEvent } from '@wagmi/core'
import { type Log } from 'viem'
import { web3Config, getValidatedContractAddresses } from './web3-config'
import { REGISTRY_ABI, CREDIT_TOKEN_ABI, MANAGER_ABI } from '@shared/contracts'

export type BlockchainEventHandler<T = any> = (event: T) => void;

export interface ContractEvent {
  eventName: string;
  args: any;
  address: string;
  blockNumber: number;
  transactionHash: string;
  logIndex: number;
  timestamp?: number;
}

export interface ParticipantAnnouncedEvent extends ContractEvent {
  participant: string;
  role: string;
  publicKey: string;
  connectionCid: string;
}

export interface RequestSubmittedEvent extends ContractEvent {
  requestId: string;
  requester: string;
  requestHash: string;
  ipfsCid: string;
}

export interface AreaRegisteredEvent extends ContractEvent {
  areaId: string;
  ownershipRoot: string;
  baselineHash: string;
  registrar: string;
}

export interface CreditIssuedEvent extends ContractEvent {
  tokenId: bigint;
  areaId: string;
  owner: string;
  isGC: boolean;
  issueTime: bigint;
  expiryTime: bigint;
  issueYear: bigint;
}

export interface CreditTransferredEvent extends ContractEvent {
  tokenId: bigint;
  from: string;
  to: string;
}

class BlockchainEventManager {
  private eventHandlers: Map<string, BlockchainEventHandler[]> = new Map();
  private unwatchFunctions: (() => void)[] = [];
  private isWatching: boolean = false;

  // Register event handler
  public on<T extends ContractEvent>(eventType: string, handler: BlockchainEventHandler<T>) {
    if (!this.eventHandlers.has(eventType)) {
      this.eventHandlers.set(eventType, []);
    }
    this.eventHandlers.get(eventType)!.push(handler);
  }

  // Remove event handler
  public off<T extends ContractEvent>(eventType: string, handler: BlockchainEventHandler<T>) {
    const handlers = this.eventHandlers.get(eventType);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index !== -1) {
        handlers.splice(index, 1);
      }
    }
  }

  // Emit event to handlers
  private emit(eventType: string, event: ContractEvent) {
    const handlers = this.eventHandlers.get(eventType);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(event);
        } catch (error) {
          console.error(`Error in event handler for ${eventType}:`, error);
        }
      });
    }
  }

  // Start watching blockchain events
  public startWatching(chainId: number) {
    if (this.isWatching) {
      console.log('Already watching blockchain events');
      return;
    }

    try {
      const addresses = getValidatedContractAddresses(chainId);
      
      // Watch Registry events
      this.watchRegistryEvents(addresses.Registry);
      
      // Watch CreditToken events
      this.watchCreditTokenEvents(addresses.CreditToken);
      
      // Watch Manager events (if needed)
      this.watchManagerEvents(addresses.Manager);
      
      this.isWatching = true;
      console.log('Started watching blockchain events for chain:', chainId);
    } catch (error) {
      console.error('Failed to start watching blockchain events:', error);
      throw error; // Re-throw to let caller handle
    }
  }

  // Stop watching blockchain events
  public stopWatching() {
    this.unwatchFunctions.forEach(unwatch => {
      try {
        unwatch();
      } catch (error) {
        console.error('Error stopping event watcher:', error);
      }
    });
    
    this.unwatchFunctions = [];
    this.isWatching = false;
    console.log('Stopped watching blockchain events');
  }

  // Watch Registry contract events
  private watchRegistryEvents(contractAddress: `0x${string}`) {
    // Watch ParticipantAnnounced events
    const unwatchParticipant = watchContractEvent(web3Config, {
      address: contractAddress,
      abi: REGISTRY_ABI,
      eventName: 'ParticipantAnnounced',
      onLogs: (logs: Log[]) => {
        logs.forEach(log => {
          const event: ParticipantAnnouncedEvent = {
            eventName: 'ParticipantAnnounced',
            args: (log as any).args,
            address: log.address,
            blockNumber: log.blockNumber ? Number(log.blockNumber) : 0,
            transactionHash: log.transactionHash || "0x",
            logIndex: log.logIndex || 0,
            participant: (log as any).args.participant,
            role: (log as any).args.role,
            publicKey: (log as any).args.publicKey,
            connectionCid: (log as any).args.connectionCid,
          };
          this.emit('ParticipantAnnounced', event);
        });
      },
    });

    // Watch RequestSubmitted events
    const unwatchRequest = watchContractEvent(web3Config, {
      address: contractAddress,
      abi: REGISTRY_ABI,
      eventName: 'RequestSubmitted',
      onLogs: (logs: Log[]) => {
        logs.forEach(log => {
          const event: RequestSubmittedEvent = {
            eventName: 'RequestSubmitted',
            args: (log as any).args,
            address: log.address,
            blockNumber: log.blockNumber ? Number(log.blockNumber) : 0,
            transactionHash: log.transactionHash || "0x",
            logIndex: log.logIndex || 0,
            requestId: (log as any).args.requestId,
            requester: (log as any).args.requester,
            requestHash: (log as any).args.requestHash,
            ipfsCid: (log as any).args.ipfsCid,
          };
          this.emit('RequestSubmitted', event);
        });
      },
    });

    // Watch AreaRegistered events
    const unwatchArea = watchContractEvent(web3Config, {
      address: contractAddress,
      abi: REGISTRY_ABI,
      eventName: 'AreaRegistered',
      onLogs: (logs: Log[]) => {
        logs.forEach(log => {
          const event: AreaRegisteredEvent = {
            eventName: 'AreaRegistered',
            args: (log as any).args,
            address: log.address,
            blockNumber: log.blockNumber ? Number(log.blockNumber) : 0,
            transactionHash: log.transactionHash || "0x",
            logIndex: log.logIndex || 0,
            areaId: (log as any).args.areaId,
            ownershipRoot: (log as any).args.ownershipRoot,
            baselineHash: (log as any).args.baselineHash,
            registrar: (log as any).args.registrar,
          };
          this.emit('AreaRegistered', event);
        });
      },
    });

    this.unwatchFunctions.push(unwatchParticipant, unwatchRequest, unwatchArea);
  }

  // Watch CreditToken contract events
  private watchCreditTokenEvents(contractAddress: `0x${string}`) {
    // Watch CreditIssued events
    const unwatchIssued = watchContractEvent(web3Config, {
      address: contractAddress,
      abi: CREDIT_TOKEN_ABI,
      eventName: 'CreditIssued',
      onLogs: (logs: Log[]) => {
        logs.forEach(log => {
          const event: CreditIssuedEvent = {
            eventName: 'CreditIssued',
            args: (log as any).args,
            address: log.address,
            blockNumber: log.blockNumber ? Number(log.blockNumber) : 0,
            transactionHash: log.transactionHash || "0x",
            logIndex: log.logIndex || 0,
            tokenId: (log as any).args.tokenId,
            areaId: (log as any).args.areaId,
            owner: (log as any).args.owner,
            isGC: (log as any).args.isGC,
            issueTime: (log as any).args.issueTime,
            expiryTime: (log as any).args.expiryTime,
            issueYear: (log as any).args.issueYear,
          };
          this.emit('CreditIssued', event);
        });
      },
    });

    // Watch Transfer events (ERC721 standard)
    const unwatchTransfer = watchContractEvent(web3Config, {
      address: contractAddress,
      abi: CREDIT_TOKEN_ABI,
      eventName: 'Transfer',
      onLogs: (logs: Log[]) => {
        logs.forEach(log => {
          const event: CreditTransferredEvent = {
            eventName: 'CreditTransferred',
            args: (log as any).args,
            address: log.address,
            blockNumber: log.blockNumber ? Number(log.blockNumber) : 0,
            transactionHash: log.transactionHash || "0x",
            logIndex: log.logIndex || 0,
            tokenId: (log as any).args.tokenId,
            from: (log as any).args.from,
            to: (log as any).args.to,
          };
          this.emit('CreditTransferred', event);
        });
      },
    });

    this.unwatchFunctions.push(unwatchIssued, unwatchTransfer);
  }

  // Watch Manager contract events (if any specific events are needed)
  private watchManagerEvents(contractAddress: `0x${string}`) {
    // Add Manager-specific event watchers here if needed
    console.log('Manager event watching not yet implemented');
  }

  public getWatchingStatus(): boolean {
    return this.isWatching;
  }

  public getActiveHandlers(): { [eventType: string]: number } {
    const counts: { [eventType: string]: number } = {};
    this.eventHandlers.forEach((handlers, eventType) => {
      counts[eventType] = handlers.length;
    });
    return counts;
  }
}

// Export singleton instance
export const blockchainEvents = new BlockchainEventManager();

// React hook for using blockchain events
export function useBlockchainEvents() {
  return {
    on: blockchainEvents.on.bind(blockchainEvents),
    off: blockchainEvents.off.bind(blockchainEvents),
    startWatching: blockchainEvents.startWatching.bind(blockchainEvents),
    stopWatching: blockchainEvents.stopWatching.bind(blockchainEvents),
    isWatching: blockchainEvents.getWatchingStatus(),
    activeHandlers: blockchainEvents.getActiveHandlers(),
  };
}