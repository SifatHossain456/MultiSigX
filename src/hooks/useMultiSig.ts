"use client";

import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { MULTISIG_ADDRESS, MULTISIG_ABI } from "@/lib/contracts";

// ── Read: Safe Info ─────────────────────────────────────────────────────────
export function useSafeInfo() {
  const { data, isLoading, error, refetch } = useReadContract({
    address: MULTISIG_ADDRESS,
    abi: MULTISIG_ABI,
    functionName: "getSafeInfo",
    query: { refetchInterval: 5000 },
  });

  if (!data) {
    return {
      owners: [] as string[],
      threshold: 0n,
      txCount: 0n,
      balance: 0n,
      isLoading,
      error,
      refetch,
    };
  }

  return {
    owners: data[0] as string[],
    threshold: data[1] as bigint,
    txCount: data[2] as bigint,
    balance: data[3] as bigint,
    isLoading,
    error,
    refetch,
  };
}

// ── Read: Single Transaction ────────────────────────────────────────────────
export function useTransaction(txId: bigint) {
  const { data, isLoading, error, refetch } = useReadContract({
    address: MULTISIG_ADDRESS,
    abi: MULTISIG_ABI,
    functionName: "getTransaction",
    args: [txId],
    query: {
      refetchInterval: 3000,
      enabled: txId >= 0n,
    },
  });

  if (!data) {
    return {
      to: "" as string,
      value: 0n,
      txData: "0x" as string,
      description: "",
      executed: false,
      cancelled: false,
      approvalCount: 0n,
      submittedAt: 0n,
      submittedBy: "" as string,
      isLoading,
      error,
      refetch,
    };
  }

  return {
    to: data[0] as string,
    value: data[1] as bigint,
    txData: data[2] as string,
    description: data[3] as string,
    executed: data[4] as boolean,
    cancelled: data[5] as boolean,
    approvalCount: data[6] as bigint,
    submittedAt: data[7] as bigint,
    submittedBy: data[8] as string,
    isLoading,
    error,
    refetch,
  };
}

// ── Read: Approval Status ───────────────────────────────────────────────────
export function useApprovalStatus(txId: bigint) {
  const { data, isLoading, error, refetch } = useReadContract({
    address: MULTISIG_ADDRESS,
    abi: MULTISIG_ABI,
    functionName: "getApprovalStatus",
    args: [txId],
    query: {
      refetchInterval: 3000,
      enabled: txId >= 0n,
    },
  });

  if (!data) {
    return {
      owners: [] as string[],
      approved: [] as boolean[],
      approvalCount: 0n,
      threshold: 0n,
      isLoading,
      error,
      refetch,
    };
  }

  return {
    owners: data[0] as string[],
    approved: data[1] as boolean[],
    approvalCount: data[2] as bigint,
    threshold: data[3] as bigint,
    isLoading,
    error,
    refetch,
  };
}

// ── Read: Pending Tx IDs ────────────────────────────────────────────────────
export function usePendingTxIds() {
  const { data, isLoading, error, refetch } = useReadContract({
    address: MULTISIG_ADDRESS,
    abi: MULTISIG_ABI,
    functionName: "getTransactionIds",
    args: [true, false, false],
    query: { refetchInterval: 4000 },
  });

  return {
    ids: (data ?? []) as bigint[],
    isLoading,
    error,
    refetch,
  };
}

// ── Read: Executed Tx IDs ───────────────────────────────────────────────────
export function useExecutedTxIds() {
  const { data, isLoading, error, refetch } = useReadContract({
    address: MULTISIG_ADDRESS,
    abi: MULTISIG_ABI,
    functionName: "getTransactionIds",
    args: [false, true, true],
    query: { refetchInterval: 10000 },
  });

  return {
    ids: (data ?? []) as bigint[],
    isLoading,
    error,
    refetch,
  };
}

// ── Read: Is Owner ──────────────────────────────────────────────────────────
export function useIsOwner(address?: string) {
  const { data, isLoading, error } = useReadContract({
    address: MULTISIG_ADDRESS,
    abi: MULTISIG_ABI,
    functionName: "isOwner",
    args: [address as `0x${string}`],
    query: {
      enabled: !!address,
      refetchInterval: 5000,
    },
  });

  return {
    isOwner: !!data,
    isLoading,
    error,
  };
}

// ── Read: Has Approved ──────────────────────────────────────────────────────
export function useHasApproved(txId: bigint, address?: string) {
  const { data, isLoading, error } = useReadContract({
    address: MULTISIG_ADDRESS,
    abi: MULTISIG_ABI,
    functionName: "approved",
    args: [txId, address as `0x${string}`],
    query: {
      enabled: !!address && txId >= 0n,
      refetchInterval: 3000,
    },
  });

  return {
    hasApproved: !!data,
    isLoading,
    error,
  };
}

// ── Write: Submit Transaction ───────────────────────────────────────────────
export function useSubmitTransaction() {
  const { writeContractAsync, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const submitTransaction = async (
    to: `0x${string}`,
    value: bigint,
    data: `0x${string}`,
    description: string
  ) => {
    return writeContractAsync({
      address: MULTISIG_ADDRESS,
      abi: MULTISIG_ABI,
      functionName: "submitTransaction",
      args: [to, value, data, description],
    });
  };

  return { submitTransaction, isPending, isConfirming, isSuccess, error };
}

// ── Write: Approve Transaction ──────────────────────────────────────────────
export function useApproveTransaction() {
  const { writeContractAsync, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const approveTransaction = async (txId: bigint) => {
    return writeContractAsync({
      address: MULTISIG_ADDRESS,
      abi: MULTISIG_ABI,
      functionName: "approveTransaction",
      args: [txId],
    });
  };

  return { approveTransaction, isPending, isConfirming, isSuccess, error };
}

// ── Write: Revoke Approval ──────────────────────────────────────────────────
export function useRevokeApproval() {
  const { writeContractAsync, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const revokeApproval = async (txId: bigint) => {
    return writeContractAsync({
      address: MULTISIG_ADDRESS,
      abi: MULTISIG_ABI,
      functionName: "revokeApproval",
      args: [txId],
    });
  };

  return { revokeApproval, isPending, isConfirming, isSuccess, error };
}

// ── Write: Execute Transaction ──────────────────────────────────────────────
export function useExecuteTransaction() {
  const { writeContractAsync, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const executeTransaction = async (txId: bigint) => {
    return writeContractAsync({
      address: MULTISIG_ADDRESS,
      abi: MULTISIG_ABI,
      functionName: "executeTransaction",
      args: [txId],
    });
  };

  return { executeTransaction, isPending, isConfirming, isSuccess, error };
}

// ── Write: Cancel Transaction ───────────────────────────────────────────────
export function useCancelTransaction() {
  const { writeContractAsync, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const cancelTransaction = async (txId: bigint) => {
    return writeContractAsync({
      address: MULTISIG_ADDRESS,
      abi: MULTISIG_ABI,
      functionName: "cancelTransaction",
      args: [txId],
    });
  };

  return { cancelTransaction, isPending, isConfirming, isSuccess, error };
}
