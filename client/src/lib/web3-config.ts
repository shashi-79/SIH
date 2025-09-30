import { createConfig, http } from 'wagmi'
import { mainnet, sepolia, localhost } from 'wagmi/chains'
import { metaMask, injected } from 'wagmi/connectors'

// Network configuration
export const chains = [localhost, sepolia, mainnet] as const;

// Wagmi configuration
export const web3Config = createConfig({
  chains,
  connectors: [
    metaMask(),
    injected(), // Fallback for other injected wallets
  ],
  transports: {
    [localhost.id]: http(),
    [sepolia.id]: http(import.meta.env.VITE_SEPOLIA_RPC_URL || 'https://rpc.sepolia.org'),
    [mainnet.id]: http(import.meta.env.VITE_MAINNET_RPC_URL || 'https://eth.llamarpc.com'),
  },
})

// Contract addresses configuration with validation
export const getContractAddresses = (chainId: number) => {
  switch (chainId) {
    case localhost.id:
      return {
        Registry: import.meta.env.VITE_REGISTRY_ADDRESS || null,
        CreditToken: import.meta.env.VITE_CREDIT_TOKEN_ADDRESS || null,
        Manager: import.meta.env.VITE_MANAGER_ADDRESS || null,
      };
    case sepolia.id:
      return {
        Registry: import.meta.env.VITE_SEPOLIA_REGISTRY_ADDRESS || null,
        CreditToken: import.meta.env.VITE_SEPOLIA_CREDIT_TOKEN_ADDRESS || null,
        Manager: import.meta.env.VITE_SEPOLIA_MANAGER_ADDRESS || null,
      };
    case mainnet.id:
      return {
        Registry: import.meta.env.VITE_MAINNET_REGISTRY_ADDRESS || null,
        CreditToken: import.meta.env.VITE_MAINNET_CREDIT_TOKEN_ADDRESS || null,
        Manager: import.meta.env.VITE_MAINNET_MANAGER_ADDRESS || null,
      };
    default:
      return {
        Registry: null,
        CreditToken: null,
        Manager: null,
      };
  }
};

// Validate contract addresses
export const areContractsDeployed = (chainId: number): boolean => {
  const addresses = getContractAddresses(chainId);
  return Boolean(addresses.Registry && addresses.CreditToken && addresses.Manager);
};

// Get validated contract addresses (throws if not available)
export const getValidatedContractAddresses = (chainId: number) => {
  const addresses = getContractAddresses(chainId);
  
  if (!addresses.Registry || !addresses.CreditToken || !addresses.Manager) {
    throw new Error(
      `Contract addresses not configured for network ${getNetworkName(chainId)} (chainId: ${chainId}). ` +
      `Please deploy contracts and configure environment variables for this network.`
    );
  }
  
  return {
    Registry: addresses.Registry as `0x${string}`,
    CreditToken: addresses.CreditToken as `0x${string}`,
    Manager: addresses.Manager as `0x${string}`,
  };
};

// Check if we're in development mode (localhost and no contracts)
export const isDevelopmentMode = (chainId: number): boolean => {
  return chainId === localhost.id && !areContractsDeployed(chainId);
};

// Get development-friendly status for wallet connection
export const getConnectionStatus = (chainId: number) => {
  const isLocalhost = chainId === localhost.id;
  const contractsDeployed = areContractsDeployed(chainId);
  const isSupported = chains.some(chain => chain.id === chainId);
  
  return {
    isSupported,
    contractsDeployed,
    isDevelopmentMode: isLocalhost && !contractsDeployed,
    networkName: getNetworkName(chainId),
    canUseBasicFeatures: isSupported, // Can connect wallet and view data
    canUseContractFeatures: contractsDeployed, // Can interact with contracts
  };
};

// Helper to get current network name
export const getNetworkName = (chainId: number) => {
  switch (chainId) {
    case localhost.id:
      return "Localhost";
    case sepolia.id:
      return "Sepolia Testnet";
    case mainnet.id:
      return "Ethereum Mainnet";
    default:
      return "Unknown Network";
  }
};