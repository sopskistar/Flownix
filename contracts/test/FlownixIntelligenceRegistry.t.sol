// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;
import {FlownixIntelligenceRegistry} from "../src/FlownixIntelligenceRegistry.sol";

contract MockAgentID {
    mapping(address => uint256) public balanceOf;
    function set(address account, uint256 balance) external { balanceOf[account] = balance; }
}

contract ResearchActor {
    function invoke(address target, bytes calldata data) external returns (bool, bytes memory) {
        return target.call(data);
    }
}

contract FlownixIntelligenceRegistryTest {
    MockAgentID private identity;
    FlownixIntelligenceRegistry private registry;
    ResearchActor private alice;
    ResearchActor private bob;
    ResearchActor private outsider;
    bytes32 private constant CASE = bytes32(uint256(1));
    bytes32 private constant LOCAL_ID = bytes32(uint256(2));
    bytes32 private constant DOC = bytes32(uint256(3));
    bytes32 private constant NEXT = bytes32(uint256(4));
    bytes32 private constant REVIEW = bytes32(uint256(5));

    function setUp() public {
        identity = new MockAgentID();
        registry = new FlownixIntelligenceRegistry(address(identity));
        alice = new ResearchActor();
        bob = new ResearchActor();
        outsider = new ResearchActor();
        identity.set(address(alice), 1);
        identity.set(address(bob), 1);
    }

    function callAs(ResearchActor user, bytes memory data) private returns (bytes memory) {
        (bool ok, bytes memory result) = user.invoke(address(registry), data);
        require(ok, "expected success");
        return result;
    }

    function rejects(ResearchActor user, bytes memory data, bytes4 error) private {
        (bool ok, bytes memory result) = user.invoke(address(registry), data);
        require(!ok && bytes4(result) == error, "unexpected rejection");
    }

    function create(ResearchActor owner) private returns (bytes32) {
        return abi.decode(callAs(owner, abi.encodeCall(registry.createMandate, (LOCAL_ID, DOC))), (bytes32));
    }

    function publish() private returns (bytes32) {
        callAs(alice, abi.encodeCall(registry.registerCase, (CASE)));
        callAs(alice, abi.encodeCall(registry.submitFinding, (CASE, DOC)));
        return registry.findingKey(address(alice), DOC);
    }

    function testNonHolderCannotWriteAnyResearchRecord() public {
        bytes4 selector = FlownixIntelligenceRegistry.AgentIDRequired.selector;
        rejects(outsider, abi.encodeCall(registry.createMandate, (LOCAL_ID, DOC)), selector);
        rejects(outsider, abi.encodeCall(registry.updateMandate, (LOCAL_ID, DOC)), selector);
        rejects(outsider, abi.encodeCall(registry.deactivateMandate, (LOCAL_ID)), selector);
        rejects(outsider, abi.encodeCall(registry.registerCase, (CASE)), selector);
        rejects(outsider, abi.encodeCall(registry.submitFinding, (CASE, DOC)), selector);
        rejects(outsider, abi.encodeCall(registry.reviewFinding,
            (DOC, REVIEW, FlownixIntelligenceRegistry.ReviewKind.Challenge)), selector);
        rejects(outsider, abi.encodeCall(registry.correctFinding, (DOC, NEXT)), selector);
    }

    function testMandateNamespaceVersionOwnershipAndDeactivation() public {
        bytes32 id = create(alice);
        require(id == keccak256(abi.encode(address(alice), LOCAL_ID)));
        require(create(bob) != id);
        rejects(alice, abi.encodeCall(registry.createMandate, (LOCAL_ID, DOC)),
            FlownixIntelligenceRegistry.AlreadyExists.selector);
        rejects(bob, abi.encodeCall(registry.updateMandate, (id, NEXT)),
            FlownixIntelligenceRegistry.OwnerRequired.selector);
        rejects(bob, abi.encodeCall(registry.deactivateMandate, (id)),
            FlownixIntelligenceRegistry.OwnerRequired.selector);
        callAs(alice, abi.encodeCall(registry.updateMandate, (id, NEXT)));
        callAs(alice, abi.encodeCall(registry.deactivateMandate, (id)));
        (address owner, bytes32 commitment, uint32 version, bool active) = registry.mandates(id);
        require(owner == address(alice) && commitment == NEXT && version == 3 && !active);
        rejects(alice, abi.encodeCall(registry.updateMandate, (id, DOC)),
            FlownixIntelligenceRegistry.InactiveMandate.selector);
        rejects(alice, abi.encodeCall(registry.deactivateMandate, (id)),
            FlownixIntelligenceRegistry.InactiveMandate.selector);
    }

    function testOwnershipIsRecheckedAfterInitialRegistration() public {
        bytes32 id = create(alice);
        identity.set(address(alice), 0);
        rejects(alice, abi.encodeCall(registry.updateMandate, (id, NEXT)),
            FlownixIntelligenceRegistry.AgentIDRequired.selector);
    }

    function testFindingValidationAndIndependentReview() public {
        rejects(alice, abi.encodeCall(registry.submitFinding, (CASE, DOC)),
            FlownixIntelligenceRegistry.InvalidReference.selector);
        bytes32 key = publish();
        (address author, bytes32 subject, bytes32 previous, bytes32 successor) = registry.findings(key);
        require(author == address(alice) && subject == CASE && previous == bytes32(0) && successor == bytes32(0));
        rejects(alice, abi.encodeCall(registry.submitFinding, (CASE, DOC)),
            FlownixIntelligenceRegistry.AlreadyExists.selector);
        rejects(bob, abi.encodeCall(registry.registerCase, (CASE)),
            FlownixIntelligenceRegistry.AlreadyExists.selector);
        rejects(alice, abi.encodeCall(registry.reviewFinding,
            (key, REVIEW, FlownixIntelligenceRegistry.ReviewKind.Challenge)), FlownixIntelligenceRegistry.SelfReview.selector);
        rejects(bob, abi.encodeCall(registry.reviewFinding,
            (DOC, REVIEW, FlownixIntelligenceRegistry.ReviewKind.Challenge)), FlownixIntelligenceRegistry.InvalidReference.selector);
        callAs(bob, abi.encodeCall(registry.reviewFinding, (key, REVIEW, FlownixIntelligenceRegistry.ReviewKind.Challenge)));
        rejects(bob, abi.encodeCall(registry.reviewFinding,
            (key, REVIEW, FlownixIntelligenceRegistry.ReviewKind.Substantiation)), FlownixIntelligenceRegistry.AlreadyExists.selector);
        callAs(bob, abi.encodeCall(registry.submitFinding, (CASE, DOC)));
        require(registry.findingKey(address(bob), DOC) != key);
    }

    function testCorrectionIsAppendOnlyAndAuthorBound() public {
        bytes32 priorKey = publish();
        rejects(bob, abi.encodeCall(registry.correctFinding, (priorKey, NEXT)),
            FlownixIntelligenceRegistry.OwnerRequired.selector);
        rejects(alice, abi.encodeCall(registry.correctFinding, (priorKey, DOC)),
            FlownixIntelligenceRegistry.AlreadyExists.selector);
        callAs(alice, abi.encodeCall(registry.correctFinding, (priorKey, NEXT)));
        (,,, bytes32 successor) = registry.findings(priorKey);
        (, bytes32 subject, bytes32 previous,) = registry.findings(registry.findingKey(address(alice), NEXT));
        require(successor == NEXT && subject == CASE && previous == priorKey);
        rejects(alice, abi.encodeCall(registry.correctFinding, (priorKey, REVIEW)),
            FlownixIntelligenceRegistry.AlreadyExists.selector);
    }

    function testZeroReferencesAndInvalidIdentityRejected() public {
        rejects(alice, abi.encodeCall(registry.registerCase, (bytes32(0))),
            FlownixIntelligenceRegistry.InvalidReference.selector);
        rejects(alice, abi.encodeCall(registry.createMandate, (bytes32(0), DOC)),
            FlownixIntelligenceRegistry.InvalidReference.selector);
        callAs(alice, abi.encodeCall(registry.registerCase, (CASE)));
        rejects(alice, abi.encodeCall(registry.submitFinding, (CASE, bytes32(0))),
            FlownixIntelligenceRegistry.InvalidReference.selector);
        try new FlownixIntelligenceRegistry(address(0)) {
            revert("expected constructor rejection");
        } catch (bytes memory data) {
            require(bytes4(data) == FlownixIntelligenceRegistry.InvalidAgentID.selector);
        }
    }
}
