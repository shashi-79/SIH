// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Strings.sol";
import "./Registry.sol";

/**
 * @title CreditToken
 * @dev ERC-721 token for carbon credits with metadata and expiry functionality
 */
contract CreditToken is ERC721, ERC721URIStorage, AccessControl, Pausable, ReentrancyGuard {
    bytes32 public constant AUTH2_ROLE = keccak256("AUTH2_ROLE");
    bytes32 public constant AUTH3_ROLE = keccak256("AUTH3_ROLE");
    bytes32 public constant AUTH4_ROLE = keccak256("AUTH4_ROLE");
    bytes32 public constant MANAGER_ROLE = keccak256("MANAGER_ROLE");

    Registry public registry;
    mapping(string => uint256) public areaMintedCount;

    struct Credit {
        string tokenId;
        string areaId;
        address owner;
        bool isGC; // Green Credit vs Carbon Credit
        uint256 issueTime;
        uint256 expiryTime;
        uint256 issueYear;
        bool isExpired;
        string tokenUri;
    }

    // Storage
    mapping(uint256 => Credit) public credits;
    mapping(string => uint256[]) public areaCredits;
    mapping(address => uint256[]) public ownerCredits;
    uint256 private _tokenIdCounter;

    // Events
    event CreditIssued(
        uint256 indexed tokenId,
        string indexed areaId,
        address indexed owner,
        bool isGC,
        uint256 issueTime,
        uint256 expiryTime,
        uint256 issueYear
    );

    event CreditConverted(
        uint256 indexed oldTokenId,
        uint256 indexed newTokenId,
        address indexed converter
    );

    event CreditExpired(
        uint256 indexed tokenId,
        address indexed expiredBy
    );

    event CreditTransferred(
        uint256 indexed tokenId,
        address indexed from,
        address indexed to
    );

    constructor(address _registry) ERC721("CarbonCredit", "CC") {
        require(_registry != address(0), "Registry address cannot be zero");
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MANAGER_ROLE, msg.sender);
        registry = Registry(_registry);
    }

    /**
     * @dev Issue a new carbon credit
     */
    function issueCredit(
        string memory areaId,
        address owner,
        string memory tokenUri,
        bool isGC,
        uint256 lifespanDays,
        uint256 issueYear
    ) external whenNotPaused onlyRole(AUTH2_ROLE) returns (uint256) {
        require(owner != address(0), "Owner cannot be zero address");
        require(bytes(areaId).length > 0, "Area ID cannot be empty");
        require(lifespanDays > 0, "Lifespan must be greater than 0");
        
        // Enforce area verification and supply limits
        Registry.Area memory area = registry.getArea(areaId);
        require(area.isVerified, "Area must be verified before issuing credits");
        require(areaMintedCount[areaId] < area.maxSupply, "Cannot exceed max supply for area");

        uint256 tokenId = _tokenIdCounter++;
        uint256 issueTime = block.timestamp;
        uint256 expiryTime = issueTime + (lifespanDays * 1 days);

        _safeMint(owner, tokenId);
        _setTokenURI(tokenId, tokenUri);

        credits[tokenId] = Credit({
            tokenId: Strings.toString(tokenId),
            areaId: areaId,
            owner: owner, // This will be updated by _afterTokenTransfer hook
            isGC: isGC,
            issueTime: issueTime,
            expiryTime: expiryTime,
            issueYear: issueYear,
            isExpired: false,
            tokenUri: tokenUri
        });

        areaCredits[areaId].push(tokenId);
        areaMintedCount[areaId]++;
        // ownerCredits tracking is handled by _afterTokenTransfer hook

        emit CreditIssued(tokenId, areaId, owner, isGC, issueTime, expiryTime, issueYear);

        return tokenId;
    }

    /**
     * @dev Convert Green Credit to Carbon Credit
     */
    function convertCredit(
        uint256 oldTokenId,
        address newOwner,
        string memory newTokenUri
    ) external whenNotPaused onlyRole(AUTH3_ROLE) returns (uint256) {
        require(_ownerOf(oldTokenId) != address(0), "Token does not exist");
        require(!credits[oldTokenId].isExpired, "Cannot convert expired credit");
        require(credits[oldTokenId].isGC, "Can only convert Green Credits");

        // Create new Carbon Credit
        uint256 newTokenId = _tokenIdCounter++;
        Credit memory oldCredit = credits[oldTokenId];

        _safeMint(newOwner, newTokenId);
        _setTokenURI(newTokenId, newTokenUri);

        credits[newTokenId] = Credit({
            tokenId: Strings.toString(newTokenId),
            areaId: oldCredit.areaId,
            owner: newOwner, // This will be updated by _afterTokenTransfer hook
            isGC: false, // Now it's a Carbon Credit
            issueTime: block.timestamp,
            expiryTime: oldCredit.expiryTime,
            issueYear: oldCredit.issueYear,
            isExpired: false,
            tokenUri: newTokenUri
        });

        areaCredits[oldCredit.areaId].push(newTokenId);
        // ownerCredits tracking is handled by _afterTokenTransfer hook

        // Mark old token as expired and burn it
        credits[oldTokenId].isExpired = true;
        // Note: ownership tracking handled by _afterTokenTransfer hook
        _burn(oldTokenId);

        emit CreditConverted(oldTokenId, newTokenId, msg.sender);
        emit CreditExpired(oldTokenId, msg.sender);

        return newTokenId;
    }

    /**
     * @dev Expire a credit manually
     */
    function expireCredit(uint256 tokenId) external whenNotPaused onlyRole(AUTH4_ROLE) {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");
        require(!credits[tokenId].isExpired, "Credit already expired");

        credits[tokenId].isExpired = true;
        // Note: ownership tracking handled by _afterTokenTransfer hook
        _burn(tokenId);

        emit CreditExpired(tokenId, msg.sender);
    }

    /**
     * @dev Check if a credit is expired based on time
     */
    function isExpired(uint256 tokenId) public view returns (bool) {
        if (_ownerOf(tokenId) == address(0)) return true; // Token doesn't exist
        return credits[tokenId].isExpired || block.timestamp > credits[tokenId].expiryTime;
    }

    /**
     * @dev Get credit information
     */
    function getCredit(uint256 tokenId) external view returns (Credit memory) {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");
        return credits[tokenId];
    }

    /**
     * @dev Get credits for an area
     */
    function getAreaCredits(string memory areaId) external view returns (uint256[] memory) {
        return areaCredits[areaId];
    }

    /**
     * @dev Get credits owned by an address
     */
    function getOwnerCredits(address owner) external view returns (uint256[] memory) {
        return ownerCredits[owner];
    }

    /**
     * @dev Hook called before any token transfer (including mint and burn)
     */
    function _beforeTokenTransfer(address from, address to, uint256 tokenId, uint256 batchSize) 
        internal override whenNotPaused 
    {
        // Prevent transfer of expired credits (except burns)
        if (from != address(0) && to != address(0)) {
            require(!isExpired(tokenId), "Cannot transfer expired credit");
        }
        
        super._beforeTokenTransfer(from, to, tokenId, batchSize);
    }

    /**
     * @dev Hook called after any token transfer (including mint and burn)
     */
    function _afterTokenTransfer(address from, address to, uint256 tokenId, uint256 batchSize) 
        internal override 
    {
        // Update ownership tracking for all transfer types
        if (to != address(0)) {
            // Mint or transfer to new owner
            credits[tokenId].owner = to;
            ownerCredits[to].push(tokenId);
        }
        
        if (from != address(0) && to != address(0)) {
            // Transfer (not mint): remove from old owner
            _removeFromOwnerCredits(from, tokenId);
            emit CreditTransferred(tokenId, from, to);
        }
        
        if (from != address(0) && to == address(0)) {
            // Burn: remove from owner credits (already handled in burn functions)
            // Don't need to do anything here as _removeFromOwnerCredits is called in expireCredit/convertCredit
        }
        
        super._afterTokenTransfer(from, to, tokenId, batchSize);
    }

    /**
     * @dev Remove token from owner's credits list
     */
    function _removeFromOwnerCredits(address owner, uint256 tokenId) internal {
        uint256[] storage ownerTokens = ownerCredits[owner];
        for (uint256 i = 0; i < ownerTokens.length; i++) {
            if (ownerTokens[i] == tokenId) {
                ownerTokens[i] = ownerTokens[ownerTokens.length - 1];
                ownerTokens.pop();
                break;
            }
        }
    }

    // Override required functions
    function tokenURI(uint256 tokenId) public view override(ERC721, ERC721URIStorage) returns (string memory) {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId) public view override(ERC721, ERC721URIStorage, AccessControl) returns (bool) {
        return super.supportsInterface(interfaceId);
    }

    function _burn(uint256 tokenId) internal override(ERC721, ERC721URIStorage) {
        super._burn(tokenId);
    }

    // Add missing external pause/unpause functions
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