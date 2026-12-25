// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import "../../contracts/VeilMovesRegistry.sol";

interface Vm {
    function envUint(string calldata) external view returns (uint256);
    function startBroadcast(uint256) external;
    function stopBroadcast() external;
}

/// BSC TESTNET rehearsal only (chain 97). Deploys the hash-only registry and
/// anchors the demo commitment from examples/demo-output.json, claims its
/// nullifier once, then marks it revealed. Key via DEPLOYER_PK env, never
/// committed or printed. Refuses to run on any chain other than 97.
contract DeployRegistry {
    Vm constant vm = Vm(0x7109709ECfa91a80626fF3989D68f67F5b1DD12D);

    function run() external returns (address registry) {
        require(block.chainid == 97, "BSC testnet only");
        bytes32 commitment = 0x3ed847cbeb367e36899b78447f6d541544d7e05e1318958537a0557385756fa4;
        bytes32 receipt = 0x9a9c9b95f81ae2799ddaafecb33e9fff4d21f6df198c1c64ed5a8e895fb28dbb;
        bytes32 nullifier = 0x54a9f4502ec60fc7f4038a57bc02cb6ed5da541c3ca65eb0f787b427fef42ced;
        vm.startBroadcast(vm.envUint("DEPLOYER_PK"));
        VeilMovesRegistry r = new VeilMovesRegistry();
        r.publish(commitment, receipt);
        r.claimNullifier(nullifier);
        r.markRevealed(commitment);
        vm.stopBroadcast();
        return address(r);
    }
}
