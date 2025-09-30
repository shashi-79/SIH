// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title Registry
 * @dev Central registry for carbon credit system participants, requests, and areas
 */
contract Registry is AccessControl, Pausable, ReentrancyGuard {
    bytes32 public constant AUTH0_ROLE = keccak256("AUTH0_ROLE");
    bytes32 public constant AUTH1_ROLE = keccak256("AUTH1_ROLE");
    bytes32 public constant AUTH2_ROLE = keccak256("AUTH2_ROLE");
    bytes32 public constant AUTH3_ROLE = keccak256("AUTH3_ROLE");
    bytes32 public constant AUTH4_ROLE = keccak256("AUTH4_ROLE");
    bytes32 public constant MANAGER_ROLE = keccak256("MANAGER_ROLE");

    struct Participant {
        address addr;
        string role;
        string publicKey;
        string connectionCid;
        bool isActive;
        uint256 createdAt;
    }

    struct Request {
        string requestId;
        address requester;
        bytes32 requestHash;
        string ipfsCid;
        string status; // pending, approved, rejected
        uint256 createdAt;
    }

    struct Area {
        string areaId;
        bytes32 ownershipRoot;
        bytes32 baselineHash;
        address registrar;
        bool isVerified;
        bytes32 outputHash;
        uint256 maxSupply;
        address verifier;
        uint256 createdAt;
    }

    // Storage
    mapping(address => Participant) public participants;
    mapping(string => Request) public requests;
    mapping(string => Area) public areas;
    mapping(address => string[]) public participantRequestIds;
    mapping(address => string[]) public registrarAreaIds;

    // Events
    event ParticipantAnnounced(
        address indexed participant,
        string role,
        string publicKey,
        string connectionCid
    );

    event RequestSubmitted(
        string indexed requestId,
        address indexed requester,
        bytes32 requestHash,
        string ipfsCid
    );

    event AreaRegistered(
        string indexed areaId,
        bytes32 ownershipRoot,
        bytes32 baselineHash,
        address indexed registrar
    );

    event AreaVerified(
        string indexed areaId,
        bytes32 outputHash,
        address indexed verifier,
        uint256 maxSupply
    );

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MANAGER_ROLE, msg.sender);
    }

    /**
     * @dev Register or update participant connection metadata
     */
    function announceParticipant(
        string memory role,
        string memory publicKey,
        string memory connectionCid
    ) external whenNotPaused {
        require(bytes(role).length > 0, "Role cannot be empty");
        require(bytes(publicKey).length > 0, "Public key cannot be empty");
        require(bytes(connectionCid).length > 0, "Connection CID cannot be empty");

        participants[msg.sender] = Participant({
            addr: msg.sender,
            role: role,
            publicKey: publicKey,
            connectionCid: connectionCid,
            isActive: true,
            createdAt: block.timestamp
        });

        emit ParticipantAnnounced(msg.sender, role, publicKey, connectionCid);
    }

    /**
     * @dev Submit a new carbon area request
     */
    function submitRequest(
        string memory requestId,
        bytes32 requestHash,
        string memory ipfsCid
    ) external whenNotPaused onlyRole(AUTH0_ROLE) {
        require(bytes(requestId).length > 0, "Request ID cannot be empty");
        require(requestHash != bytes32(0), "Request hash cannot be empty");
        require(bytes(requests[requestId].requestId).length == 0, "Request already exists");

        requests[requestId] = Request({
            requestId: requestId,
            requester: msg.sender,
            requestHash: requestHash,
            ipfsCid: ipfsCid,
            status: "pending",
            createdAt: block.timestamp
        });

        participantRequestIds[msg.sender].push(requestId);

        emit RequestSubmitted(requestId, msg.sender, requestHash, ipfsCid);
    }

    /**
     * @dev Register a verified carbon area
     */
    function registerArea(
        string memory areaId,
        bytes32 ownershipRoot,
        bytes32 baselineHash
    ) external whenNotPaused onlyRole(AUTH1_ROLE) {
        require(bytes(areaId).length > 0, "Area ID cannot be empty");
        require(ownershipRoot != bytes32(0), "Ownership root cannot be empty");
        require(baselineHash != bytes32(0), "Baseline hash cannot be empty");
        require(bytes(areas[areaId].areaId).length == 0, "Area already exists");

        areas[areaId] = Area({
            areaId: areaId,
            ownershipRoot: ownershipRoot,
            baselineHash: baselineHash,
            registrar: msg.sender,
            isVerified: false,
            outputHash: bytes32(0),
            maxSupply: 0,
            verifier: address(0),
            createdAt: block.timestamp
        });

        registrarAreaIds[msg.sender].push(areaId);

        emit AreaRegistered(areaId, ownershipRoot, baselineHash, msg.sender);
    }

    /**
     * @dev Verify an area after AI consensus
     */
    function verifyArea(
        string memory areaId,
        bytes32 outputHash,
        uint256 maxSupply
    ) external whenNotPaused onlyRole(AUTH2_ROLE) {
        require(bytes(areas[areaId].areaId).length > 0, "Area does not exist");
        require(!areas[areaId].isVerified, "Area already verified");
        require(outputHash != bytes32(0), "Output hash cannot be empty");
        require(maxSupply > 0, "Max supply must be greater than 0");

        areas[areaId].isVerified = true;
        areas[areaId].outputHash = outputHash;
        areas[areaId].maxSupply = maxSupply;
        areas[areaId].verifier = msg.sender;

        emit AreaVerified(areaId, outputHash, msg.sender, maxSupply);
    }

    /**
     * @dev Update request status
     */
    function updateRequestStatus(
        string memory requestId,
        string memory status
    ) external whenNotPaused onlyRole(AUTH0_ROLE) {
        require(bytes(requests[requestId].requestId).length > 0, "Request does not exist");
        requests[requestId].status = status;
    }

    /**
     * @dev Get participant info
     */
    function getParticipant(address participant) external view returns (Participant memory) {
        return participants[participant];
    }

    /**
     * @dev Get request info
     */
    function getRequest(string memory requestId) external view returns (Request memory) {
        return requests[requestId];
    }

    /**
     * @dev Get area info
     */
    function getArea(string memory areaId) external view returns (Area memory) {
        return areas[areaId];
    }

    /**
     * @dev Get participant's request IDs
     */
    function getParticipantRequests(address participant) external view returns (string[] memory) {
        return participantRequestIds[participant];
    }

    /**
     * @dev Get registrar's area IDs
     */
    function getRegistrarAreas(address registrar) external view returns (string[] memory) {
        return registrarAreaIds[registrar];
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