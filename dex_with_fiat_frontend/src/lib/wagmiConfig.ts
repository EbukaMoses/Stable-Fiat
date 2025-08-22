import { http, createConfig } from 'wagmi';
import { defineChain } from 'viem';
import { ETHEREUM_CHAIN_CONFIG } from './ethereum';

// Define Mantle Sepolia chain (5003)
const mantleSepolia = defineChain({
    id: 5003,
    name: 'Mantle Sepolia',
    nativeCurrency: { decimals: 18, name: 'Ether', symbol: 'ETH' },
    rpcUrls: { default: { http: ['https://rpc.sepolia.mantle.xyz'] } },
    blockExplorers: { default: { name: 'Mantle Sepolia Explorer', url: 'https://sepolia.mantlescan.xyz' } },
});

// Allow custom chain from env if different
const selectedChain = mantleSepolia;

export const wagmiConfig = createConfig({
    chains: [selectedChain],
    transports: {
        [selectedChain.id]: http(ETHEREUM_CHAIN_CONFIG.rpcUrl || selectedChain.rpcUrls.default.http[0]),
    },
});

export { mantleSepolia as currentChain };
