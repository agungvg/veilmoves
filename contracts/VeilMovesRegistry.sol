// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title VeilMovesRegistry — on-chain anchor for salted intent commitments.
/// @notice Rehearsal registry (BSC testnet). Stores ONLY hashes: the intent
///         size/timing/recipient stay off-chain with the agent until reveal.
///         This is a salted-hash commitment, NOT zero-knowledge. No funds,
///         no token, no Four.meme call — publishing a hash cannot launch
///         or trade anything.
/// @dev Privacy split: public = commitment hash, receipt hash, publisher,
///      timestamp, reveal flag. Private = intent contents + salt (agent).
///      Anyone can verify a reveal off-chain by recomputing
///      sha256(salt:canonical intent) and comparing to `commitmentOf`.
contract VeilMovesRegistry {
    struct Entry {
        address publisher;
        uint64 publishedAt;
        bytes32 receiptHash; // selective-disclosure receipt (kind+symbol)
        bool revealed;
    }

    mapping(bytes32 => Entry) private _entries; // commitment => entry
    mapping(bytes32 => bool) public nullifierUsed;

    event CommitmentPublished(bytes32 indexed commitment, address indexed publisher, bytes32 receiptHash, uint64 publishedAt);
    event CommitmentRevealed(bytes32 indexed commitment, address indexed publisher);
    event NullifierClaimed(bytes32 indexed nullifier, address indexed claimer);

    error ZeroCommitment();
    error AlreadyPublished();
    error UnknownCommitment();
    error NotPublisher();
    error AlreadyRevealed();
    error NullifierReplay();

    /// @notice Anchor a commitment before the move. First publisher wins;
    ///         re-publishing the same hash reverts (no backdating/replay).
    function publish(bytes32 commitment, bytes32 receiptHash) external {
        if (commitment == bytes32(0)) revert ZeroCommitment();
        if (_entries[commitment].publisher != address(0)) revert AlreadyPublished();
        _entries[commitment] = Entry(msg.sender, uint64(block.timestamp), receiptHash, false);
        emit CommitmentPublished(commitment, msg.sender, receiptHash, uint64(block.timestamp));
    }

    /// @notice Mark revealed after the agent discloses intent+salt off-chain.
    ///         Only the original publisher may flip the flag.
    function markRevealed(bytes32 commitment) external {
        Entry storage e = _entries[commitment];
        if (e.publisher == address(0)) revert UnknownCommitment();
        if (e.publisher != msg.sender) revert NotPublisher();
        if (e.revealed) revert AlreadyRevealed();
        e.revealed = true;
        emit CommitmentRevealed(commitment, msg.sender);
    }

    /// @notice One-time nullifier claim; a second claim of the same
    ///         nullifier reverts, so one commitment cannot be spent twice.
    function claimNullifier(bytes32 nullifier) external {
        if (nullifierUsed[nullifier]) revert NullifierReplay();
        nullifierUsed[nullifier] = true;
        emit NullifierClaimed(nullifier, msg.sender);
    }

    function entryOf(bytes32 commitment)
        external
        view
        returns (address publisher, uint64 publishedAt, bytes32 receiptHash, bool revealed)
    {
        Entry memory e = _entries[commitment];
        return (e.publisher, e.publishedAt, e.receiptHash, e.revealed);
    }
}
