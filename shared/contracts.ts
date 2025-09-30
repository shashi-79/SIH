// Contract addresses and configuration
export const CONTRACT_ADDRESSES = {
  // These will be populated after deployment
  Registry: "",
  CreditToken: "",
  Manager: "",
} as const;

// Network configuration
export const NETWORK_CONFIG = {
  chainId: parseInt(import.meta.env.VITE_CHAIN_ID || "31337"),
  chainName: import.meta.env.VITE_CHAIN_NAME || "Localhost",
  rpcUrl: import.meta.env.VITE_RPC_URL || "http://127.0.0.1:8545",
};

// Contract ABIs for frontend use
export const REGISTRY_ABI = [
  "function announceParticipant(string role, string publicKey, string connectionCid) external",
  "function submitRequest(string requestId, bytes32 requestHash, string ipfsCid) external",
  "function registerArea(string areaId, bytes32 ownershipRoot, bytes32 baselineHash) external",
  "function verifyArea(string areaId, bytes32 outputHash, uint256 maxSupply) external",
  "function updateRequestStatus(string requestId, string status) external",
  "function getParticipant(address participant) external view returns (tuple(address addr, string role, string publicKey, string connectionCid, bool isActive, uint256 createdAt))",
  "function getRequest(string requestId) external view returns (tuple(string requestId, address requester, bytes32 requestHash, string ipfsCid, string status, uint256 createdAt))",
  "function getArea(string areaId) external view returns (tuple(string areaId, bytes32 ownershipRoot, bytes32 baselineHash, address registrar, bool isVerified, bytes32 outputHash, uint256 maxSupply, address verifier, uint256 createdAt))",
  "function getParticipantRequests(address participant) external view returns (string[])",
  "function getRegistrarAreas(address registrar) external view returns (string[])",
  "function pause() external",
  "function unpause() external",
  "function grantRole(bytes32 role, address account) external",
  "function revokeRole(bytes32 role, address account) external",
  "event ParticipantAnnounced(address indexed participant, string role, string publicKey, string connectionCid)",
  "event RequestSubmitted(string indexed requestId, address indexed requester, bytes32 requestHash, string ipfsCid)",
  "event AreaRegistered(string indexed areaId, bytes32 ownershipRoot, bytes32 baselineHash, address indexed registrar)",
  "event AreaVerified(string indexed areaId, bytes32 outputHash, address indexed verifier, uint256 maxSupply)"
] as const;

export const CREDIT_TOKEN_ABI = [
  "function issueCredit(string areaId, address owner, string tokenUri, bool isGC, uint256 lifespanDays, uint256 issueYear) external returns (uint256)",
  "function convertCredit(uint256 oldTokenId, address newOwner, string newTokenUri) external returns (uint256)",
  "function expireCredit(uint256 tokenId) external",
  "function isExpired(uint256 tokenId) external view returns (bool)",
  "function getCredit(uint256 tokenId) external view returns (tuple(string tokenId, string areaId, address owner, bool isGC, uint256 issueTime, uint256 expiryTime, uint256 issueYear, bool isExpired, string tokenUri))",
  "function getAreaCredits(string areaId) external view returns (uint256[])",
  "function getOwnerCredits(address owner) external view returns (uint256[])",
  "function ownerOf(uint256 tokenId) external view returns (address)",
  "function tokenURI(uint256 tokenId) external view returns (string)",
  "function transferFrom(address from, address to, uint256 tokenId) external",
  "function safeTransferFrom(address from, address to, uint256 tokenId) external",
  "function safeTransferFrom(address from, address to, uint256 tokenId, bytes data) external",
  "function approve(address to, uint256 tokenId) external",
  "function getApproved(uint256 tokenId) external view returns (address)",
  "function setApprovalForAll(address operator, bool approved) external",
  "function isApprovedForAll(address owner, address operator) external view returns (bool)",
  "function pause() external",
  "function unpause() external",
  "function grantRole(bytes32 role, address account) external",
  "function revokeRole(bytes32 role, address account) external",
  "event CreditIssued(uint256 indexed tokenId, string indexed areaId, address indexed owner, bool isGC, uint256 issueTime, uint256 expiryTime, uint256 issueYear)",
  "event CreditConverted(uint256 indexed oldTokenId, uint256 indexed newTokenId, address indexed converter)",
  "event CreditExpired(uint256 indexed tokenId, address indexed expiredBy)",
  "event CreditTransferred(uint256 indexed tokenId, address indexed from, address indexed to)",
  "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
  "event Approval(address indexed owner, address indexed approved, uint256 indexed tokenId)",
  "event ApprovalForAll(address indexed owner, address indexed operator, bool approved)"
] as const;

export const MANAGER_ABI = [
  "function processCompleteWorkflow(string requestId, bytes32 requestHash, string ipfsCid, string areaId, bytes32 ownershipRoot, bytes32 baselineHash, bytes32 outputHash, uint256 maxSupply, address creditRecipient, string tokenUri, bool isGC, uint256 lifespanDays, uint256 issueYear) external",
  "function voteForAreaConsensus(string areaId, bytes32 outputHash, uint256 maxSupply) external",
  "function batchExpireCredits(uint256[] tokenIds) external",
  "function batchConvertCredits(uint256[] oldTokenIds, address[] newOwners, string[] newTokenUris) external",
  "function getSystemStats() external view returns (uint256 totalParticipants, uint256 totalAreas, uint256 totalCredits)",
  "function hasAreaReachedConsensus(string areaId) external view returns (bool)",
  "function getAreaConsensusCount(string areaId) external view returns (uint256)",
  "function hasVotedForArea(string areaId, address voter) external view returns (bool)",
  "function updateCreditToken(address newCreditToken) external",
  "function updateRegistry(address newRegistry) external",
  "function emergencyPauseAll() external",
  "function emergencyUnpauseAll() external",
  "function grantRoleAcrossContracts(bytes32 role, address account) external",
  "function revokeRoleAcrossContracts(bytes32 role, address account) external",
  "function pause() external",
  "function unpause() external",
  "function grantRole(bytes32 role, address account) external",
  "function revokeRole(bytes32 role, address account) external"
] as const;

// Role constants
export const ROLES = {
  DEFAULT_ADMIN_ROLE: "0x0000000000000000000000000000000000000000000000000000000000000000",
  USER_ROLE: "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef12",
  AUTH0_ROLE: "0xabc123def456abc123def456abc123def456abc123def456abc123def456abc123",
  AUTH1_ROLE: "0xdef456abc123def456abc123def456abc123def456abc123def456abc123def456",
  AUTH2_ROLE: "0x123abc456def123abc456def123abc456def123abc456def123abc456def123abc",
  AUTH3_ROLE: "0x456def123abc456def123abc456def123abc456def123abc456def123abc456def",
  AUTH4_ROLE: "0x789ghi012jkl789ghi012jkl789ghi012jkl789ghi012jkl789ghi012jkl789g",
  MANAGER_ROLE: "0xabc789def012abc789def012abc789def012abc789def012abc789def012abc789",
} as const;