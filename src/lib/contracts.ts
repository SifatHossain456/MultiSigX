export const MULTISIG_ADDRESS =
  (process.env.NEXT_PUBLIC_MULTISIG_ADDRESS as `0x${string}`) ||
  "0x0000000000000000000000000000000000000000";

export const MULTISIG_ABI = [
  // ── State variable getters ─────────────────────────────────────────────────
  {
    name: "owners",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "uint256" }],
    outputs: [{ name: "", type: "address" }],
  },
  {
    name: "isOwner",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "bool" }],
  },
  {
    name: "threshold",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "txCount",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "approved",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "txId", type: "uint256" },
      { name: "owner", type: "address" },
    ],
    outputs: [{ name: "", type: "bool" }],
  },
  // ── View functions ─────────────────────────────────────────────────────────
  {
    name: "getOwners",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "address[]" }],
  },
  {
    name: "getTransaction",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "txId", type: "uint256" }],
    outputs: [
      { name: "to", type: "address" },
      { name: "value", type: "uint256" },
      { name: "data", type: "bytes" },
      { name: "description", type: "string" },
      { name: "executed", type: "bool" },
      { name: "cancelled", type: "bool" },
      { name: "approvalCount", type: "uint256" },
      { name: "submittedAt", type: "uint256" },
      { name: "submittedBy", type: "address" },
    ],
  },
  {
    name: "getApprovalStatus",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "txId", type: "uint256" }],
    outputs: [
      { name: "_owners", type: "address[]" },
      { name: "_approved", type: "bool[]" },
      { name: "_approvalCount", type: "uint256" },
      { name: "_threshold", type: "uint256" },
    ],
  },
  {
    name: "getSafeInfo",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      { name: "_owners", type: "address[]" },
      { name: "_threshold", type: "uint256" },
      { name: "_txCount", type: "uint256" },
      { name: "_balance", type: "uint256" },
    ],
  },
  {
    name: "getPendingCount",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "count", type: "uint256" }],
  },
  {
    name: "getTransactionIds",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "pending", type: "bool" },
      { name: "executed", type: "bool" },
      { name: "cancelled", type: "bool" },
    ],
    outputs: [{ name: "ids", type: "uint256[]" }],
  },
  // ── Write functions ────────────────────────────────────────────────────────
  {
    name: "submitTransaction",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "to", type: "address" },
      { name: "value", type: "uint256" },
      { name: "data", type: "bytes" },
      { name: "description", type: "string" },
    ],
    outputs: [{ name: "txId", type: "uint256" }],
  },
  {
    name: "approveTransaction",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "txId", type: "uint256" }],
    outputs: [],
  },
  {
    name: "revokeApproval",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "txId", type: "uint256" }],
    outputs: [],
  },
  {
    name: "executeTransaction",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "txId", type: "uint256" }],
    outputs: [],
  },
  {
    name: "cancelTransaction",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "txId", type: "uint256" }],
    outputs: [],
  },
  {
    name: "addOwner",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "owner", type: "address" }],
    outputs: [],
  },
  {
    name: "removeOwner",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "owner", type: "address" }],
    outputs: [],
  },
  {
    name: "changeThreshold",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "newThreshold", type: "uint256" }],
    outputs: [],
  },
  // ── Events ─────────────────────────────────────────────────────────────────
  {
    name: "TransactionSubmitted",
    type: "event",
    inputs: [
      { indexed: true, name: "txId", type: "uint256" },
      { indexed: true, name: "submittedBy", type: "address" },
      { indexed: false, name: "to", type: "address" },
      { indexed: false, name: "value", type: "uint256" },
      { indexed: false, name: "description", type: "string" },
    ],
  },
  {
    name: "TransactionApproved",
    type: "event",
    inputs: [
      { indexed: true, name: "txId", type: "uint256" },
      { indexed: true, name: "owner", type: "address" },
    ],
  },
  {
    name: "ApprovalRevoked",
    type: "event",
    inputs: [
      { indexed: true, name: "txId", type: "uint256" },
      { indexed: true, name: "owner", type: "address" },
    ],
  },
  {
    name: "TransactionExecuted",
    type: "event",
    inputs: [
      { indexed: true, name: "txId", type: "uint256" },
      { indexed: true, name: "executedBy", type: "address" },
    ],
  },
  {
    name: "TransactionCancelled",
    type: "event",
    inputs: [{ indexed: true, name: "txId", type: "uint256" }],
  },
  {
    name: "OwnerAdded",
    type: "event",
    inputs: [{ indexed: true, name: "owner", type: "address" }],
  },
  {
    name: "OwnerRemoved",
    type: "event",
    inputs: [{ indexed: true, name: "owner", type: "address" }],
  },
  {
    name: "ThresholdChanged",
    type: "event",
    inputs: [{ indexed: false, name: "newThreshold", type: "uint256" }],
  },
] as const;
