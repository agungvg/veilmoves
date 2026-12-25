// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import "../contracts/VeilMovesRegistry.sol";

contract VeilMovesRegistryTest {
    VeilMovesRegistry r = new VeilMovesRegistry();
    bytes32 c = bytes32(uint256(0xC0FFEE));
    bytes32 receipt = bytes32(uint256(0xBEEF));

    function testPublishRevealNullifier() public {
        r.publish(c, receipt);
        (address pub, uint64 ts, bytes32 rh, bool rev) = r.entryOf(c);
        require(pub == address(this) && ts > 0 && rh == receipt && !rev, "entry");
        try r.publish(c, receipt) { revert("republish must fail"); } catch {}
        r.claimNullifier(bytes32(uint256(1)));
        try r.claimNullifier(bytes32(uint256(1))) { revert("replay must fail"); } catch {}
        r.markRevealed(c);
        (,,, rev) = r.entryOf(c);
        require(rev, "revealed");
        try r.markRevealed(c) { revert("double reveal must fail"); } catch {}
    }
}
