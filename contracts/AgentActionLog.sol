// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract AgentActionLog {
    struct Action {
        address actor;
        string actionType;
        string content;
        bytes32 contentHash;
        uint256 timestamp;
    }

    Action public latestAction;
    uint256 public actionCount;

    event ActionRecorded(
        address indexed actor,
        string actionType,
        string content,
        bytes32 contentHash,
        uint256 timestamp
    );

    function recordAction(
        string calldata actionType,
        string calldata content,
        bytes32 contentHash
    ) external {
        latestAction = Action({
            actor: msg.sender,
            actionType: actionType,
            content: content,
            contentHash: contentHash,
            timestamp: block.timestamp
        });
        actionCount++;

        emit ActionRecorded(msg.sender, actionType, content, contentHash, block.timestamp);
    }
}
