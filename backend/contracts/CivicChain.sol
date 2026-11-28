// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title CivicChain
 * @dev Smart Contract for CivicChain AI - Immutable Public Complaint Lifecycle Audit Trail
 */
contract CivicChain {
    address public admin;

    enum ActionType { CREATED, ASSIGNED, IN_PROGRESS, RESOLVED, VERIFIED_CLOSED, ESCALATED }

    struct AuditRecord {
        string complaintCode;
        ActionType action;
        string actorRole;
        string actorName;
        string dataHash;
        uint256 timestamp;
        string notes;
    }

    struct ComplaintRecord {
        string complaintCode;
        string department;
        string currentStatus;
        uint256 createdAt;
        uint256 lastUpdatedAt;
        bool exists;
    }

    mapping(string => ComplaintRecord) public complaints;
    mapping(string => AuditRecord[]) private auditTrails;
    string[] public allComplaintCodes;

    event ComplaintCreated(string indexed complaintCode, string department, string dataHash, uint256 timestamp);
    event StatusUpdated(string indexed complaintCode, ActionType action, string actorRole, string dataHash, uint256 timestamp);
    event ComplaintResolved(string indexed complaintCode, string resolutionHash, uint256 timestamp);
    event ComplaintEscalated(string indexed complaintCode, string reason, uint256 timestamp);

    constructor() {
        admin = msg.sender;
    }

    function registerComplaint(
        string memory _complaintCode,
        string memory _department,
        string memory _actorRole,
        string memory _actorName,
        string memory _dataHash
    ) public returns (bytes32) {
        require(!complaints[_complaintCode].exists, "Complaint already registered");

        complaints[_complaintCode] = ComplaintRecord({
            complaintCode: _complaintCode,
            department: _department,
            currentStatus: "Submitted",
            createdAt: block.timestamp,
            lastUpdatedAt: block.timestamp,
            exists: true
        });

        allComplaintCodes.push(_complaintCode);

        auditTrails[_complaintCode].push(AuditRecord({
            complaintCode: _complaintCode,
            action: ActionType.CREATED,
            actorRole: _actorRole,
            actorName: _actorName,
            dataHash: _dataHash,
            timestamp: block.timestamp,
            notes: "Complaint registered via CivicChain portal"
        }));

        emit ComplaintCreated(_complaintCode, _department, _dataHash, block.timestamp);
        return keccak256(abi.encodePacked(_complaintCode, block.timestamp, _dataHash));
    }

    function updateStatus(
        string memory _complaintCode,
        ActionType _action,
        string memory _statusString,
        string memory _actorRole,
        string memory _actorName,
        string memory _dataHash,
        string memory _notes
    ) public returns (bytes32) {
        require(complaints[_complaintCode].exists, "Complaint does not exist");

        complaints[_complaintCode].currentStatus = _statusString;
        complaints[_complaintCode].lastUpdatedAt = block.timestamp;

        auditTrails[_complaintCode].push(AuditRecord({
            complaintCode: _complaintCode,
            action: _action,
            actorRole: _actorRole,
            actorName: _actorName,
            dataHash: _dataHash,
            timestamp: block.timestamp,
            notes: _notes
        }));

        emit StatusUpdated(_complaintCode, _action, _actorRole, _dataHash, block.timestamp);
        return keccak256(abi.encodePacked(_complaintCode, _statusString, block.timestamp, _dataHash));
    }

    function getAuditTrailCount(string memory _complaintCode) public view returns (uint256) {
        return auditTrails[_complaintCode].length;
    }

    function getAuditRecord(string memory _complaintCode, uint256 index) public view returns (
        ActionType action,
        string memory actorRole,
        string memory actorName,
        string memory dataHash,
        uint256 timestamp,
        string memory notes
    ) {
        require(index < auditTrails[_complaintCode].length, "Index out of bounds");
        AuditRecord memory r = auditTrails[_complaintCode][index];
        return (r.action, r.actorRole, r.actorName, r.dataHash, r.timestamp, r.notes);
    }

    function verifyComplaint(string memory _complaintCode, string memory _expectedDataHash) public view returns (bool) {
        if (!complaints[_complaintCode].exists || auditTrails[_complaintCode].length == 0) {
            return false;
        }
        return keccak256(abi.encodePacked(auditTrails[_complaintCode][0].dataHash)) == keccak256(abi.encodePacked(_expectedDataHash));
    }
}
