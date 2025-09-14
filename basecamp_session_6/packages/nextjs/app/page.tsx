"use client";
import { ConnectedAddress } from "~~/components/ConnectedAddress";
import { ControlsPanel } from "~~/components/ControlsPanel";
import { EventsTimeline } from "~~/components/EventsTimeline";
import { useScaffoldReadContract } from "~~/hooks/scaffold-stark/useScaffoldReadContract";
import { useAccount } from "~~/hooks/useAccount";

const RedesignedHome = () => {
  // 1. All React hooks are called at the top, preserving the original logic.
  const { address } = useAccount();

  const {
    data: counterValue,
    isLoading,
    error,
    refetch,
  } = useScaffoldReadContract({
    contractName: "CounterContract",
    functionName: "get_counter",
  });

  const { data: ownerAddress } = useScaffoldReadContract({
    contractName: "CounterContract",
    functionName: "owner",
  });

  // 2. Conditional rendering is performed after all hooks.

  // A) Clean "Connect Wallet" screen
  if (!address) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-100">
        <div className="w-full max-w-md p-8 text-center bg-white border rounded-xl shadow-lg border-slate-200">
          <div className="mx-auto mb-4 text-5xl">⚡️</div>
          <h1 className="text-2xl font-bold text-slate-800">
            Welcome to the Starknet dApp
          </h1>
          <p className="mt-2 text-slate-500">
            Please connect your wallet to continue.
          </p>
          <div className="mt-6">
            <ConnectedAddress />
          </div>
        </div>
      </div>
    );
  }

  // B) Minimalist Error screen
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-red-50">
        <div className="w-full max-w-md p-8 text-center bg-white border border-red-200 rounded-xl shadow-md">
          <div className="mx-auto mb-4 text-5xl">😟</div>
          <h2 className="text-xl font-semibold text-red-800">
            Failed to Load Contract Data
          </h2>
          <p className="mt-2 text-red-600">
            There was an issue connecting to the contract. Please check your
            network and try again.
          </p>
        </div>
      </div>
    );
  }

  // C) Simple Loading screen
  if (isLoading || counterValue === undefined) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
        <svg
          className="w-12 h-12 text-blue-500 animate-spin"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          ></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
        <h2 className="mt-4 text-lg font-semibold text-slate-700">
          Fetching Data...
        </h2>
        <p className="text-slate-500">Connecting to the Starknet contract.</p>
      </div>
    );
  }

  // --- Main Application UI (for connected users) ---

  const currentValue = Number(counterValue);

  // Address normalization logic remains the same.
  const normalizeAddress = (addr: any): string => {
    if (!addr) return "";
    let hex =
      typeof addr === "bigint"
        ? addr.toString(16)
        : String(addr).toLowerCase().replace(/^0x/, "");
    return hex.padStart(64, "0");
  };

  const isOwner =
    address &&
    ownerAddress &&
    normalizeAddress(address) === normalizeAddress(ownerAddress);

  return (
    <div className="flex min-h-screen font-sans bg-slate-50 text-slate-800">
      {/* Left Sidebar */}
      <aside className="flex flex-col w-72 bg-white border-r border-slate-200 p-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500 rounded-lg">
            <svg
              className="w-6 h-6 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold">Starknet App</h1>
        </div>

        <div className="mt-10">
          <p className="text-sm font-semibold text-slate-400 uppercase">
            Connected Wallet
          </p>
          <div className="mt-2">
            <ConnectedAddress />
          </div>
        </div>

        {isOwner && (
          <div className="mt-6 flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <span className="text-lg">👑</span>
            <span className="text-sm font-semibold text-blue-700">
              Contract Owner
            </span>
          </div>
        )}

        <div className="mt-auto text-xs text-center text-slate-400">
          <p>Powered by Starknet</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="w-full max-w-5xl mx-auto">
          <h2 className="text-4xl font-bold tracking-tight text-slate-900">
            Counter Dashboard
          </h2>
          <p className="mt-1 text-slate-500">
            Interact with the smart contract below.
          </p>

          {/* Controls Card */}
          <div className="mt-8 bg-white p-8 border border-slate-200 rounded-xl shadow-sm">
            <h3 className="text-xl font-semibold text-slate-800 mb-6">
              Contract Controls
            </h3>
            <ControlsPanel
              counterValue={currentValue}
              onUpdate={refetch}
              currentAddress={address}
              ownerAddress={ownerAddress}
            />
          </div>

          {/* Events Card */}
          <div className="mt-8 bg-white p-8 border border-slate-200 rounded-xl shadow-sm">
            <div className="mb-6">
              <h3 className="text-xl font-semibold text-slate-800">
                Transaction History
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                A real-time log of all counter events from the blockchain.
              </p>
            </div>
            <EventsTimeline />
          </div>
        </div>
      </main>
    </div>
  );
};

export default RedesignedHome;