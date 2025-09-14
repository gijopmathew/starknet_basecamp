"use client";

import { useState, useMemo, ChangeEvent } from "react";
import { useScaffoldWriteContract } from "~~/hooks/scaffold-stark/useScaffoldWriteContract";
import { useScaffoldMultiWriteContract } from "~~/hooks/scaffold-stark/useScaffoldMultiWriteContract";
import { useDeployedContractInfo } from "~~/hooks/scaffold-stark/useDeployedContractInfo";

// --- Type Definitions (Unchanged) ---
interface CounterControlsProps {
  counterValue: number;
  onUpdate: () => void;
  currentAddress?: string;
  ownerAddress?: string | bigint;
}

// --- Helper Functions (Unchanged) ---
const normalizeAddress = (addr: string | bigint | undefined): string => {
  if (!addr) return "";
  const hex = typeof addr === 'bigint' ? addr.toString(16) : String(addr).replace(/^0x/, '');
  return hex.toLowerCase().padStart(64, "0");
};


// --- Redesigned Child Components ---

const CounterDisplay = ({ value }: { value: number }) => (
  <div className="text-center">
    <p className="text-sm font-medium text-slate-500 mb-1">Current Value</p>
    <div className="text-8xl font-bold tracking-tight text-slate-900">
      {String(value)}
    </div>
  </div>
);

const ActionButton = ({ onClick, disabled, title, children }: {
  onClick: () => void;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    title={title}
    className="flex items-center justify-center w-16 h-16 text-3xl font-bold text-white bg-blue-500 rounded-full transition-all duration-200 enabled:hover:bg-blue-600 enabled:active:scale-95 disabled:bg-slate-300 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
  >
    {children}
  </button>
);

const OwnerControls = ({ isOwner, inputValue, onInputChange, onSetCounter, isLoading }: {
  isOwner: boolean;
  inputValue: string;
  onInputChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onSetCounter: () => void;
  isLoading: boolean;
}) => (
  <div className="mt-8 pt-8 border-t border-slate-200">
    <div className="flex items-center justify-between mb-4">
      <h4 className="text-lg font-semibold text-slate-700">Owner Actions</h4>
      <span className={`px-3 py-1 text-xs font-medium rounded-full ${isOwner ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-600"}`}>
        {isOwner ? "Owner Access" : "Access Denied"}
      </span>
    </div>
    <div className="flex items-center gap-3">
      <input
        type="text"
        placeholder={isOwner ? "Set a new value..." : "Owner access required"}
        className="w-full h-12 px-4 text-lg text-center bg-white border border-slate-300 rounded-md shadow-sm transition-all duration-200 disabled:bg-slate-100 disabled:cursor-not-allowed focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
        value={inputValue}
        onChange={onInputChange}
        disabled={isLoading || !isOwner}
      />
      <button
        type="button"
        onClick={onSetCounter}
        disabled={!inputValue || isLoading || !isOwner}
        className="h-12 px-6 font-semibold text-white bg-slate-800 rounded-md transition-all duration-200 enabled:hover:bg-slate-900 enabled:active:scale-95 disabled:bg-slate-300 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-800 focus-visible:ring-offset-2"
      >
        {isLoading ? (
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Setting...</span>
          </div>
        ) : (
          "Set Value"
        )}
      </button>
    </div>
  </div>
);

// --- Main Redesigned Component ---

export const ControlsPanel = ({ counterValue, onUpdate, currentAddress, ownerAddress }: CounterControlsProps) => {
  const [inputValue, setInputValue] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const { data: counterContract } = useDeployedContractInfo("CounterContract");

  // useMemo for isOwner check remains the same.
  const isOwner = useMemo(() => {
    if (!currentAddress || !ownerAddress) return false;
    return normalizeAddress(currentAddress) === normalizeAddress(ownerAddress);
  }, [currentAddress, ownerAddress]);

  // --- Contract Interactions (Hooks are unchanged) ---
  const { sendAsync: increaseCounter } = useScaffoldWriteContract({ contractName: "CounterContract", functionName: "increment_counter" });
  const { sendAsync: decreaseCounter } = useScaffoldWriteContract({ contractName: "CounterContract", functionName: "decrease_counter" });
  const { sendAsync: setCounter } = useScaffoldWriteContract({
    contractName: "CounterContract",
    functionName: "set_counter",
    args: [inputValue ? parseInt(inputValue) : 0],
  });
  const { sendAsync: resetCounterMulticall } = useScaffoldMultiWriteContract({
    calls: counterContract ? [
      { contractName: "Strk", functionName: "approve", args: [counterContract.address, 1000000000000000000n] },
      { contractName: "CounterContract", functionName: "reset_counter" },
    ] : [],
  });

  // --- Event Handlers (Logic is unchanged) ---
  const handleTransaction = async (tx: () => Promise<any>, updateDelay = 1000) => {
    try {
      setIsLoading(true);
      await tx();
      // A small delay to allow the chain to update before refetching data
      setTimeout(() => {
        onUpdate();
        setIsLoading(false);
      }, updateDelay);
    } catch (error) {
      console.error("❌ Transaction failed:", error);
      setIsLoading(false);
    }
  };

  const handleSetCounter = () => {
    if (!inputValue || isNaN(parseInt(inputValue)) || parseInt(inputValue) < 0) {
      alert("Please enter a valid non-negative number.");
      return;
    }
    handleTransaction(setCounter).then(() => setInputValue(""));
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow only empty string or positive integers
    if (value === "" || /^\d+$/.test(value)) {
      setInputValue(value);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Main Counter Display and Basic Controls */}
      <div className="mb-8">
        <CounterDisplay value={counterValue} />
      </div>

      <div className="flex items-center justify-center gap-4">
        <ActionButton
          onClick={() => handleTransaction(increaseCounter)}
          title="Increase counter"
          disabled={isLoading}
        >
          +
        </ActionButton>
        <ActionButton
          onClick={() => handleTransaction(decreaseCounter)}
          disabled={counterValue === 0 || isLoading}
          title={counterValue === 0 ? "Cannot decrease below zero" : "Decrease counter"}
        >
          −
        </ActionButton>
        <ActionButton
          onClick={() => handleTransaction(resetCounterMulticall, 2000)}
          disabled={counterValue === 0 || isLoading}
          title={counterValue === 0 ? "Counter is already zero" : "Reset counter to zero"}
        >
          🔄
        </ActionButton>
      </div>
      
      {/* Owner-specific Controls Section */}
      <OwnerControls
        isOwner={isOwner}
        inputValue={inputValue}
        onInputChange={handleInputChange}
        onSetCounter={handleSetCounter}
        isLoading={isLoading}
      />
    </div>
  );
};