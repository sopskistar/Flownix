// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

interface IAgentID {
    function balanceOf(address owner) external view returns (uint256);
}

/// @notice Append-only research attribution. No administrator or custody.
contract FlownixIntelligenceRegistry {
    enum ReviewKind { Substantiation, AdditionalEvidence, Challenge, MissingEvidence }
    struct Mandate { address owner; bytes32 commitment; uint32 version; bool active; }
    struct Finding { address author; bytes32 caseId; bytes32 previous; bytes32 successor; }

    address public constant OFFICIAL_AGENT_ID = address(bytes20(hex"60b9262456de011f7d15a54cdd8c48baaa8b022f"));
    IAgentID public immutable agentId;
    mapping(bytes32 => Mandate) public mandates;
    mapping(bytes32 => bool) public cases;
    mapping(bytes32 => Finding) public findings;
    mapping(bytes32 => bool) public usedDocuments;

    error InvalidReference();
    error InvalidAgentID();
    error AgentIDRequired();
    error AlreadyExists();
    error OwnerRequired();
    error InactiveMandate();
    error SelfReview();

    event MandateVersion(bytes32 indexed id, address indexed author, bytes32 indexed commitment, uint32 version, bool active);
    event CaseRegistered(bytes32 indexed caseId, address indexed author);
    event FindingPublished(bytes32 indexed document, address indexed author, bytes32 indexed caseId, bytes32 previous);
    event FindingReviewed(bytes32 indexed document, address indexed author, bytes32 indexed finding, ReviewKind kind);

    constructor(address identity) {
        if (identity.code.length == 0 || (block.chainid == 56 && identity != OFFICIAL_AGENT_ID)) {
            revert InvalidAgentID();
        }
        agentId = IAgentID(identity);
    }

    modifier onlyAgent() {
        if (agentId.balanceOf(msg.sender) == 0) revert AgentIDRequired();
        _;
    }

    function createMandate(bytes32 id, bytes32 commitment) external onlyAgent returns (bytes32 key) {
        if (id == bytes32(0) || commitment == bytes32(0)) revert InvalidReference();
        key = keccak256(abi.encode(msg.sender, id));
        if (mandates[key].owner != address(0)) revert AlreadyExists();
        mandates[key] = Mandate(msg.sender, commitment, 1, true);
        emit MandateVersion(key, msg.sender, commitment, 1, true);
    }

    function updateMandate(bytes32 id, bytes32 commitment) external onlyAgent {
        Mandate storage mandate = ownedMandate(id);
        if (commitment == bytes32(0)) revert InvalidReference();
        if (commitment == mandate.commitment) revert AlreadyExists();
        mandate.commitment = commitment;
        emit MandateVersion(id, msg.sender, commitment, ++mandate.version, true);
    }

    function deactivateMandate(bytes32 id) external onlyAgent {
        Mandate storage mandate = ownedMandate(id);
        mandate.active = false;
        emit MandateVersion(id, msg.sender, mandate.commitment, ++mandate.version, false);
    }

    function ownedMandate(bytes32 id) private view returns (Mandate storage mandate) {
        mandate = mandates[id];
        if (mandate.owner != msg.sender) revert OwnerRequired();
        if (!mandate.active) revert InactiveMandate();
    }

    /// Anyone with Agent ID can register an existing case hash. Registration names the
    /// sender who registered the hash and confers no ownership over the case.
    function registerCase(bytes32 caseId) external onlyAgent {
        if (caseId == bytes32(0)) revert InvalidReference();
        if (cases[caseId]) revert AlreadyExists();
        cases[caseId] = true;
        emit CaseRegistered(caseId, msg.sender);
    }

    function submitFinding(bytes32 caseId, bytes32 document) external onlyAgent {
        if (!cases[caseId]) revert InvalidReference();
        publishFinding(caseId, document, bytes32(0));
    }

    function reviewFinding(bytes32 finding, bytes32 document, ReviewKind kind) external onlyAgent {
        address findingAuthor = findings[finding].author;
        if (findingAuthor == address(0)) revert InvalidReference();
        if (findingAuthor == msg.sender) revert SelfReview();
        // Namespace commitments by sender so an unrelated sender cannot reserve
        // a copied document hash ahead of the author.
        useDocument(document);
        emit FindingReviewed(document, msg.sender, finding, kind);
    }

    function correctFinding(bytes32 previous, bytes32 document) external onlyAgent {
        Finding storage prior = findings[previous];
        if (prior.author != msg.sender) revert OwnerRequired();
        if (prior.successor != bytes32(0)) revert AlreadyExists();
        publishFinding(prior.caseId, document, previous);
        prior.successor = document;
    }

    function findingKey(address author, bytes32 document) public pure returns (bytes32) {
        return keccak256(abi.encode(author, document));
    }

    function publishFinding(bytes32 caseId, bytes32 document, bytes32 previous) private {
        bytes32 key = useDocument(document);
        findings[key] = Finding(msg.sender, caseId, previous, bytes32(0));
        emit FindingPublished(document, msg.sender, caseId, previous);
    }

    function useDocument(bytes32 document) private returns (bytes32 key) {
        if (document == bytes32(0)) revert InvalidReference();
        key = findingKey(msg.sender, document);
        if (usedDocuments[key]) revert AlreadyExists();
        usedDocuments[key] = true;
    }
}
