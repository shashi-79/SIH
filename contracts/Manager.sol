// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./Registry.sol";
import "./CreditToken.sol";

/**
 * @title Manager
 * @dev Central management contract for the carbon credit system
 */
contract Manager is AccessControl, Pausable, ReentrancyGuard {
    bytes32 public constant AUTH0_ROLE = keccak256("AUTH0_ROLE");
    bytes32 public constant AUTH1_ROLE = keccak256("AUTH1_ROLE");
    bytes32 public constant AUTH2_ROLE = keccak256("AUTH2_ROLE");
    bytes32 public constant AUTH3_ROLE = keccak256("AUTH3_ROLE");
    bytes32 public constant AUTH4_ROLE = keccak256("AUTH4_ROLE");
    bytes32 public constant MANAGER_ROLE = keccak256("MANAGER_ROLE");

    Registry public registry;
    CreditToken public creditToken;

    // System parameters
    uint256 public constant MIN_CONSENSUS_THRESHOLD = 3;
    uint256 public constant MAX_CREDIT_LIFESPAN_DAYS = 3650; // 10 years
    mapping(string => uint256) public areaConsensusCount;
    mapping(string => mapping(address => bool)) public areaConsensusVotes;

    // Events
    event SystemInitialized(address registry, address creditToken);
    event ConsensusReached(string indexed areaId, uint256 consensusCount);
    event CreditSystemUpdated(address oldToken, address newToken);

    constructor(address _registry, address _creditToken) {
        require(_registry != address(0), "Registry address cannot be zero");
        require(_creditToken != address(0), "CreditToken address cannot be zero");

        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MANAGER_ROLE, msg.sender);

        registry = Registry(_registry);
        creditToken = CreditToken(_creditToken);

        emit SystemInitialized(_registry, _creditToken);
    }

    /**
     * @dev Complete end-to-end workflow from request to credit issuance
     */
    function processCompleteWorkflow(
        string memory requestId,
        bytes32 requestHash,
        string memory ipfsCid,
        string memory areaId,
        bytes32 ownershipRoot,
        bytes32 baselineHash,
        bytes32 outputHash,
        uint256 maxSupply,
        address creditRecipient,
        string memory tokenUri,
        bool isGC,
        uint256 lifespanDays,
        uint256 issueYear
    ) external whenNotPaused onlyRole(MANAGER_ROLE) {
        // Step 1: Submit request (AUTH0)
        registry.submitRequest(requestId, requestHash, ipfsCid);

        // Step 2: Register area (AUTH1)
        registry.registerArea(areaId, ownershipRoot, baselineHash);

        // Step 3: Verify area (AUTH2)
        registry.verifyArea(areaId, outputHash, maxSupply);

        // Step 4: Issue credit (AUTH2)
        require(lifespanDays <= MAX_CREDIT_LIFESPAN_DAYS, "Lifespan exceeds maximum");
        creditToken.issueCredit(areaId, creditRecipient, tokenUri, isGC, lifespanDays, issueYear);
    }

    /**
     * @dev Vote for area verification consensus (AUTH2 only)
     */
    function voteForAreaConsensus(
        string memory areaId,
        bytes32 outputHash,
        uint256 maxSupply
    ) external whenNotPaused onlyRole(AUTH2_ROLE) {
        require(!areaConsensusVotes[areaId][msg.sender], "Already voted for this area");

        areaConsensusVotes[areaId][msg.sender] = true;
        areaConsensusCount[areaId]++;

        if (areaConsensusCount[areaId] >= MIN_CONSENSUS_THRESHOLD) {
            registry.verifyArea(areaId, outputHash, maxSupply);
            emit ConsensusReached(areaId, areaConsensusCount[areaId]);
        }
    }

    /**
     * @dev Batch expire multiple credits (AUTH4 only)
     */
    function batchExpireCredits(uint256[] memory tokenIds) external whenNotPaused onlyRole(AUTH4_ROLE) {
        for (uint256 i = 0; i < tokenIds.length; i++) {
            if (!creditToken.isExpired(tokenIds[i])) {
                creditToken.expireCredit(tokenIds[i]);
            }
        }
    }

    /**
     * @dev Batch convert Green Credits to Carbon Credits (AUTH3 only)
     */
    function batchConvertCredits(
        uint256[] memory oldTokenIds,
        address[] memory newOwners,
        string[] memory newTokenUris
    ) external whenNotPaused onlyRole(AUTH3_ROLE) {
        require(
            oldTokenIds.length == newOwners.length && 
            newOwners.length == newTokenUris.length,
            "Array lengths must match"
        );

        for (uint256 i = 0; i < oldTokenIds.length; i++) {
            creditToken.convertCredit(oldTokenIds[i], newOwners[i], newTokenUris[i]);
        }
    }

    /**
     * @dev Get system statistics
     */
    function getSystemStats() external view returns (
        uint256 totalParticipants,
        uint256 totalAreas,
        uint256 totalCredits
    ) {
        // Note: These would need to be tracked in the contracts
        // For now, returning placeholder values
        return (0, 0, 0);
    }

    /**
     * @dev Check if area has reached consensus
     */
    function hasAreaReachedConsensus(string memory areaId) external view returns (bool) {
        return areaConsensusCount[areaId] >= MIN_CONSENSUS_THRESHOLD;
    }

    /**
     * @dev Get area consensus count
     */
    function getAreaConsensusCount(string memory areaId) external view returns (uint256) {
        return areaConsensusCount[areaId];
    }

    /**
     * @dev Check if address has voted for area consensus
     */
    function hasVotedForArea(string memory areaId, address voter) external view returns (bool) {
        return areaConsensusVotes[areaId][voter];
    }

    /**
     * @dev Update credit token contract (emergency function)
     */
    function updateCreditToken(address newCreditToken) external onlyRole(MANAGER_ROLE) {
        require(newCreditToken != address(0), "New token address cannot be zero");
        address oldToken = address(creditToken);
        creditToken = CreditToken(newCreditToken);
        emit CreditSystemUpdated(oldToken, newCreditToken);
    }

    /**
     * @dev Update registry contract (emergency function)
     */
    function updateRegistry(address newRegistry) external onlyRole(MANAGER_ROLE) {
        require(newRegistry != address(0), "New registry address cannot be zero");
        registry = Registry(newRegistry);
    }

    /**
     * @dev Emergency pause all contracts
     */
    function emergencyPauseAll() external onlyRole(MANAGER_ROLE) {
        _pause();
        registry.pause();
        creditToken.pause();
    }

    /**
     * @dev Emergency unpause all contracts
     */
    function emergencyUnpauseAll() external onlyRole(MANAGER_ROLE) {
        _unpause();
        registry.unpause();
        creditToken.unpause();
    }

    /**
     * @dev Grant role across all contracts
     */
    function grantRoleAcrossContracts(bytes32 role, address account) external onlyRole(MANAGER_ROLE) {
        _grantRole(role, account);
        registry.grantRole(role, account);
        creditToken.grantRole(role, account);
    }

    /**
     * @dev Revoke role across all contracts
     */
    function revokeRoleAcrossContracts(bytes32 role, address account) external onlyRole(MANAGER_ROLE) {
        _revokeRole(role, account);
        registry.revokeRole(role, account);
        creditToken.revokeRole(role, account);
    }

    // Admin functions
    function pause() external onlyRole(MANAGER_ROLE) {
        _pause();
    }

    function unpause() external onlyRole(MANAGER_ROLE) {
        _unpause();
    }

    function grantRole(bytes32 role, address account) public override onlyRole(getRoleAdmin(role)) {
        _grantRole(role, account);
    }

    function revokeRole(bytes32 role, address account) public override onlyRole(getRoleAdmin(role)) {
        _revokeRole(role, account);
    }
}