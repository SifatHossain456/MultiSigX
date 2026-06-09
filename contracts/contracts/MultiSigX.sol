// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * MultiSigX — M-of-N Multi-Signature Wallet
 *
 * Any owner can submit a transaction proposal.
 * Once `threshold` owners approve, any owner can execute it.
 * Owners can revoke their own approval before execution.
 * Ownership changes must go through the multisig itself (self-calls).
 *
 * Replay protection: each tx has a unique `txId` (auto-incrementing nonce).
 * Reentrancy: handled by marking executed=true before the external call.
 */
contract MultiSigX {

    // ── State ─────────────────────────────────────────────────────────────────

    struct Transaction {
        address to;
        uint256 value;
        bytes   data;
        string  description;
        bool    executed;
        bool    cancelled;
        uint256 approvalCount;
        uint256 submittedAt;
        address submittedBy;
    }

    address[] public owners;
    mapping(address => bool) public isOwner;
    uint256 public threshold;          // minimum approvals needed
    uint256 public txCount;            // total submitted (also next txId)

    mapping(uint256 => Transaction) public transactions;
    mapping(uint256 => mapping(address => bool)) public approved; // txId => owner => approved

    // ── Events ────────────────────────────────────────────────────────────────

    event TransactionSubmitted(uint256 indexed txId, address indexed submittedBy, address to, uint256 value, string description);
    event TransactionApproved(uint256 indexed txId, address indexed owner);
    event ApprovalRevoked(uint256 indexed txId, address indexed owner);
    event TransactionExecuted(uint256 indexed txId, address indexed executedBy);
    event TransactionCancelled(uint256 indexed txId);
    event OwnerAdded(address indexed owner);
    event OwnerRemoved(address indexed owner);
    event ThresholdChanged(uint256 newThreshold);

    // ── Modifiers ─────────────────────────────────────────────────────────────

    modifier onlyOwner() {
        require(isOwner[msg.sender], "Not an owner");
        _;
    }

    modifier onlySelf() {
        require(msg.sender == address(this), "Only via multisig");
        _;
    }

    modifier txExists(uint256 txId) {
        require(txId < txCount, "Tx does not exist");
        _;
    }

    modifier notExecuted(uint256 txId) {
        require(!transactions[txId].executed, "Already executed");
        require(!transactions[txId].cancelled, "Cancelled");
        _;
    }

    // ── Constructor ───────────────────────────────────────────────────────────

    constructor(address[] memory _owners, uint256 _threshold) {
        require(_owners.length >= 1, "Need at least 1 owner");
        require(_threshold >= 1 && _threshold <= _owners.length, "Invalid threshold");

        for (uint256 i = 0; i < _owners.length; i++) {
            address owner = _owners[i];
            require(owner != address(0), "Zero address");
            require(!isOwner[owner], "Duplicate owner");
            isOwner[owner] = true;
            owners.push(owner);
        }
        threshold = _threshold;
    }

    // ── Receive ETH ───────────────────────────────────────────────────────────

    receive() external payable {}

    // ── Submit ────────────────────────────────────────────────────────────────

    /**
     * @notice Submit a new transaction proposal.
     * @param to       Target address.
     * @param value    ETH to send (wei).
     * @param data     Calldata for the call (empty for plain ETH transfers).
     * @param description Human-readable description shown in the UI.
     */
    function submitTransaction(
        address to,
        uint256 value,
        bytes calldata data,
        string calldata description
    ) external onlyOwner returns (uint256 txId) {
        require(to != address(0), "Zero address");

        txId = txCount++;
        transactions[txId] = Transaction({
            to:            to,
            value:         value,
            data:          data,
            description:   description,
            executed:      false,
            cancelled:     false,
            approvalCount: 0,
            submittedAt:   block.timestamp,
            submittedBy:   msg.sender
        });

        emit TransactionSubmitted(txId, msg.sender, to, value, description);
    }

    // ── Approve ───────────────────────────────────────────────────────────────

    function approveTransaction(uint256 txId)
        external
        onlyOwner
        txExists(txId)
        notExecuted(txId)
    {
        require(!approved[txId][msg.sender], "Already approved");
        approved[txId][msg.sender] = true;
        transactions[txId].approvalCount++;
        emit TransactionApproved(txId, msg.sender);
    }

    // ── Revoke ────────────────────────────────────────────────────────────────

    function revokeApproval(uint256 txId)
        external
        onlyOwner
        txExists(txId)
        notExecuted(txId)
    {
        require(approved[txId][msg.sender], "Not approved");
        approved[txId][msg.sender] = false;
        transactions[txId].approvalCount--;
        emit ApprovalRevoked(txId, msg.sender);
    }

    // ── Execute ───────────────────────────────────────────────────────────────

    function executeTransaction(uint256 txId)
        external
        onlyOwner
        txExists(txId)
        notExecuted(txId)
    {
        Transaction storage txn = transactions[txId];
        require(txn.approvalCount >= threshold, "Below threshold");
        require(address(this).balance >= txn.value, "Insufficient ETH");

        txn.executed = true; // mark before call to prevent reentrancy

        (bool success, ) = txn.to.call{value: txn.value}(txn.data);
        require(success, "Execution failed");

        emit TransactionExecuted(txId, msg.sender);
    }

    // ── Cancel (submitter only) ───────────────────────────────────────────────

    function cancelTransaction(uint256 txId)
        external
        txExists(txId)
        notExecuted(txId)
    {
        require(
            transactions[txId].submittedBy == msg.sender || msg.sender == address(this),
            "Not submitter"
        );
        transactions[txId].cancelled = true;
        emit TransactionCancelled(txId);
    }

    // ── Owner Management (only via multisig self-call) ────────────────────────

    function addOwner(address owner) external onlySelf {
        require(owner != address(0) && !isOwner[owner], "Invalid");
        isOwner[owner] = true;
        owners.push(owner);
        emit OwnerAdded(owner);
    }

    function removeOwner(address owner) external onlySelf {
        require(isOwner[owner], "Not an owner");
        require(owners.length - 1 >= threshold, "Would break threshold");
        isOwner[owner] = false;
        for (uint256 i = 0; i < owners.length; i++) {
            if (owners[i] == owner) {
                owners[i] = owners[owners.length - 1];
                owners.pop();
                break;
            }
        }
        emit OwnerRemoved(owner);
    }

    function changeThreshold(uint256 newThreshold) external onlySelf {
        require(newThreshold >= 1 && newThreshold <= owners.length, "Invalid threshold");
        threshold = newThreshold;
        emit ThresholdChanged(newThreshold);
    }

    // ── Views ─────────────────────────────────────────────────────────────────

    function getOwners() external view returns (address[] memory) {
        return owners;
    }

    function getTransaction(uint256 txId) external view returns (
        address to,
        uint256 value,
        bytes memory data,
        string memory description,
        bool executed,
        bool cancelled,
        uint256 approvalCount,
        uint256 submittedAt,
        address submittedBy
    ) {
        Transaction storage t = transactions[txId];
        return (t.to, t.value, t.data, t.description, t.executed, t.cancelled, t.approvalCount, t.submittedAt, t.submittedBy);
    }

    function getApprovalStatus(uint256 txId) external view returns (
        address[] memory _owners,
        bool[] memory _approved,
        uint256 _approvalCount,
        uint256 _threshold
    ) {
        _owners = owners;
        _approved = new bool[](owners.length);
        for (uint256 i = 0; i < owners.length; i++) {
            _approved[i] = approved[txId][owners[i]];
        }
        _approvalCount = transactions[txId].approvalCount;
        _threshold = threshold;
    }

    function getSafeInfo() external view returns (
        address[] memory _owners,
        uint256 _threshold,
        uint256 _txCount,
        uint256 _balance
    ) {
        return (owners, threshold, txCount, address(this).balance);
    }

    function getPendingCount() external view returns (uint256 count) {
        for (uint256 i = 0; i < txCount; i++) {
            if (!transactions[i].executed && !transactions[i].cancelled) count++;
        }
    }

    function getTransactionIds(bool pending, bool executed, bool cancelled)
        external view returns (uint256[] memory ids)
    {
        uint256 count = 0;
        for (uint256 i = 0; i < txCount; i++) {
            Transaction storage t = transactions[i];
            if ((pending && !t.executed && !t.cancelled) ||
                (executed && t.executed) ||
                (cancelled && t.cancelled)) count++;
        }
        ids = new uint256[](count);
        uint256 idx = 0;
        for (uint256 i = 0; i < txCount; i++) {
            Transaction storage t = transactions[i];
            if ((pending && !t.executed && !t.cancelled) ||
                (executed && t.executed) ||
                (cancelled && t.cancelled)) {
                ids[idx++] = i;
            }
        }
    }
}
