'use client';

import { CCIPSimpleBridge } from '@/components/CCIPSimpleBridge';

export default function CCIPPage() {
    return (
        <main className="min-h-screen w-full bg-gray-950 text-gray-100 p-4 md:p-8">
            <div className="max-w-3xl mx-auto">
                <h1 className="text-2xl md:text-3xl font-semibold mb-4">Cross-chain Bridge (CCIP)</h1>
                <p className="text-sm text-gray-400 mb-6">
                    Use Chainlink CCIP to bridge supported tokens across test networks. Connect a wallet to begin.
                </p>
                <div className="overflow-hidden rounded-xl border border-gray-800">
                    <CCIPSimpleBridge isDarkMode={true} />
                </div>
            </div>
        </main>
    );
}
