import type { Chain } from 'viem';
import {
    arbitrumSepolia,
    avalancheFuji,
    baseSepolia,
    bscTestnet,
    optimismSepolia,
    polygonAmoy,
    sepolia,
} from 'viem/chains';

// Minimal testnet token list using Chainlink CCIP test tokens from docs
export interface TokenConfig {
    symbol: string;
    address: Record<number, `0x${string}`>;
    logoURL: string;
    tags: string[];
}

const tokensList: TokenConfig[] = [
    {
        symbol: 'CCIP-BnM',
        address: {
            [arbitrumSepolia.id]: '0xA8C0c11bf64AF62CDCA6f93D3769B88BdD7cb93D',
            [avalancheFuji.id]: '0xD21341536c5cF5EB1bcb58f6723cE26e8D8E90e4',
            [baseSepolia.id]: '0x88A2d74F47a237a62e7A51cdDa67270CE381555e',
            [bscTestnet.id]: '0xbFA2ACd33ED6EEc0ed3Cc06bF1ac38d22b36B9e9',
            [optimismSepolia.id]: '0x8aF4204e30565DF93352fE8E1De78925F6664dA7',
            [polygonAmoy.id]: '0xcab0EF91Bee323d1A617c0a027eE753aFd6997E4',
            [sepolia.id]: '0xFd57b4ddBf88a4e07fF4e34C487b99af2Fe82a05',
        },
        logoURL:
            'https://smartcontract.imgix.net/tokens/ccip-bnm.webp?auto=compress%2Cformat',
        tags: ['chainlink', 'default'],
    },
    {
        symbol: 'CCIP-LnM',
        address: {
            [optimismSepolia.id]: '0x044a6B4b561af69D2319A2f4be5Ec327a6975D0a',
            [sepolia.id]: '0x466D489b6d36E7E3b824ef491C225F5830E81cC1',
        },
        logoURL:
            'https://smartcontract.imgix.net/tokens/ccip-lnm.webp?auto=compress%2Cformat',
        tags: ['chainlink', 'default'],
    },
];

// Network configuration (addresses from Chainlink docs example for testnets)
export interface NetworkConfig {
    chains: { chain: Chain }[];
    linkContracts: Record<number, `0x${string}`>;
    routerAddresses: Record<number, `0x${string}`>;
    chainSelectors: Record<number, string>;
    tokensList: TokenConfig[];
}

export const networkConfig: NetworkConfig = {
    chains: [
        { chain: sepolia },
        { chain: optimismSepolia },
    ],
    linkContracts: {
        [sepolia.id]: '0x779877A7B0D9E8603169DdbD7836e478b4624789',
        [optimismSepolia.id]: '0xE4aB69C077896252FAFBD49EFD26B5D171A32410',
    },
    routerAddresses: {
        [sepolia.id]: '0x0BF3dE8c5D3e8A2B34D2BEeB17ABfCeBaf363A59',
        [optimismSepolia.id]: '0x114a20a10b43d4115e5aeef7345a1a71d2a60c57',
    },
    chainSelectors: {
        [sepolia.id]: '16015286601757825753',
        [optimismSepolia.id]: '5224473277236331295',
    },
    tokensList,
};

export interface CCIPTheme {
    theme: {
        palette: {
            primary: string;
            background: string;
            border: string;
            text: string;
            muted: string;
            input: string;
            popover: string;
            selected: string;
            warning: string;
            warningBackground: string;
        };
        shape: { radius: number };
    };
    fromChain?: number;
    toChain?: number;
    token?: string;
}

export const ccipTheme: CCIPTheme = {
    theme: {
        palette: {
            primary: '#60A5FA',
            background: '#0B1220',
            border: '#1E293B',
            text: '#E5E7EB',
            muted: '#94A3B8',
            input: '#0F172A',
            popover: '#0F172A',
            selected: '#1F2937',
            warning: '#F59E0B',
            warningBackground: '#FEF3C7',
        },
        shape: { radius: 10 },
    },
    // Optional defaults
    fromChain: sepolia.id,
    toChain: optimismSepolia.id,
    token: 'CCIP-BnM',
};
