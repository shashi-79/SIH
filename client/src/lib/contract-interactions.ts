import { writeContract, readContract, getAccount, waitForTransactionReceipt } from '@wagmi/core'
import { web3Config, getValidatedContractAddresses } from './web3-config'
import { REGISTRY_ABI, CREDIT_TOKEN_ABI, MANAGER_ABI } from '@shared/contracts'
import { type Hash } from 'viem'

export class ContractInteractions {
  private static getAddresses(chainId: number) {
    return getValidatedContractAddresses(chainId);
  }

  // Registry Contract Interactions
  static async announceParticipant(
    chainId: number,
    role: string,
    publicKey: string,
    connectionCid: string
  ): Promise<Hash> {
    const addresses = this.getAddresses(chainId);
    
    const hash = await writeContract(web3Config, {
      address: addresses.Registry as `0x${string}`,
      abi: REGISTRY_ABI,
      functionName: 'announceParticipant',
      args: [role, publicKey, connectionCid],
    });

    return hash;
  }

  static async submitRequest(
    chainId: number,
    requestId: string,
    requestHash: `0x${string}`,
    ipfsCid: string
  ): Promise<Hash> {
    const addresses = this.getAddresses(chainId);
    
    const hash = await writeContract(web3Config, {
      address: addresses.Registry as `0x${string}`,
      abi: REGISTRY_ABI,
      functionName: 'submitRequest',
      args: [requestId, requestHash, ipfsCid],
    });

    return hash;
  }

  static async registerArea(
    chainId: number,
    areaId: string,
    ownershipRoot: `0x${string}`,
    baselineHash: `0x${string}`
  ): Promise<Hash> {
    const addresses = this.getAddresses(chainId);
    
    const hash = await writeContract(web3Config, {
      address: addresses.Registry as `0x${string}`,
      abi: REGISTRY_ABI,
      functionName: 'registerArea',
      args: [areaId, ownershipRoot, baselineHash],
    });

    return hash;
  }

  static async verifyArea(
    chainId: number,
    areaId: string,
    outputHash: `0x${string}`,
    maxSupply: bigint
  ): Promise<Hash> {
    const addresses = this.getAddresses(chainId);
    
    const hash = await writeContract(web3Config, {
      address: addresses.Registry as `0x${string}`,
      abi: REGISTRY_ABI,
      functionName: 'verifyArea',
      args: [areaId, outputHash, maxSupply],
    });

    return hash;
  }

  // Credit Token Contract Interactions
  static async issueCredit(
    chainId: number,
    areaId: string,
    owner: `0x${string}`,
    tokenUri: string,
    isGC: boolean,
    lifespanDays: bigint,
    issueYear: bigint
  ): Promise<Hash> {
    const addresses = this.getAddresses(chainId);
    
    const hash = await writeContract(web3Config, {
      address: addresses.CreditToken as `0x${string}`,
      abi: CREDIT_TOKEN_ABI,
      functionName: 'issueCredit',
      args: [areaId, owner, tokenUri, isGC, lifespanDays, issueYear],
    });

    return hash;
  }

  static async convertCredit(
    chainId: number,
    oldTokenId: bigint,
    newOwner: `0x${string}`,
    newTokenUri: string
  ): Promise<Hash> {
    const addresses = this.getAddresses(chainId);
    
    const hash = await writeContract(web3Config, {
      address: addresses.CreditToken as `0x${string}`,
      abi: CREDIT_TOKEN_ABI,
      functionName: 'convertCredit',
      args: [oldTokenId, newOwner, newTokenUri],
    });

    return hash;
  }

  static async transferCredit(
    chainId: number,
    from: `0x${string}`,
    to: `0x${string}`,
    tokenId: bigint
  ): Promise<Hash> {
    const addresses = this.getAddresses(chainId);
    
    const hash = await writeContract(web3Config, {
      address: addresses.CreditToken as `0x${string}`,
      abi: CREDIT_TOKEN_ABI,
      functionName: 'transferFrom',
      args: [from, to, tokenId],
    });

    return hash;
  }

  // Read Functions
  static async getParticipant(chainId: number, address: `0x${string}`) {
    const addresses = this.getAddresses(chainId);
    
    return await readContract(web3Config, {
      address: addresses.Registry as `0x${string}`,
      abi: REGISTRY_ABI,
      functionName: 'getParticipant',
      args: [address],
    });
  }

  static async getArea(chainId: number, areaId: string) {
    const addresses = this.getAddresses(chainId);
    
    return await readContract(web3Config, {
      address: addresses.Registry as `0x${string}`,
      abi: REGISTRY_ABI,
      functionName: 'getArea',
      args: [areaId],
    });
  }

  static async getCredit(chainId: number, tokenId: bigint) {
    const addresses = this.getAddresses(chainId);
    
    return await readContract(web3Config, {
      address: addresses.CreditToken as `0x${string}`,
      abi: CREDIT_TOKEN_ABI,
      functionName: 'getCredit',
      args: [tokenId],
    });
  }

  static async getCreditsByOwner(chainId: number, owner: `0x${string}`) {
    const addresses = this.getAddresses(chainId);
    
    return await readContract(web3Config, {
      address: addresses.CreditToken as `0x${string}`,
      abi: CREDIT_TOKEN_ABI,
      functionName: 'getOwnerCredits',
      args: [owner],
    });
  }

  static async getCreditsByArea(chainId: number, areaId: string) {
    const addresses = this.getAddresses(chainId);
    
    return await readContract(web3Config, {
      address: addresses.CreditToken as `0x${string}`,
      abi: CREDIT_TOKEN_ABI,
      functionName: 'getAreaCredits',
      args: [areaId],
    });
  }

  // Helper function to wait for transaction confirmation
  static async waitForTransaction(hash: Hash) {
    return await waitForTransactionReceipt(web3Config, { hash });
  }
}