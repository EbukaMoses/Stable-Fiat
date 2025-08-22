// Ethereum Contract ABIs and Configuration

// USDT ERC20 Contract ABI (standard ERC20 functions we need)
export const USDT_ABI = [
    {
        "constant": true,
        "inputs": [{ "name": "_owner", "type": "address" }],
        "name": "balanceOf",
        "outputs": [{ "name": "balance", "type": "uint256" }],
        "type": "function"
    },
    {
        "constant": false,
        "inputs": [
            { "name": "_spender", "type": "address" },
            { "name": "_value", "type": "uint256" }
        ],
        "name": "approve",
        "outputs": [{ "name": "", "type": "bool" }],
        "type": "function"
    },
    {
        "constant": true,
        "inputs": [
            { "name": "_owner", "type": "address" },
            { "name": "_spender", "type": "address" }
        ],
        "name": "allowance",
        "outputs": [{ "name": "", "type": "uint256" }],
        "type": "function"
    },
    {
        "constant": false,
        "inputs": [
            { "name": "_to", "type": "address" },
            { "name": "_value", "type": "uint256" }
        ],
        "name": "transfer",
        "outputs": [{ "name": "", "type": "bool" }],
        "type": "function"
    },
    {
        "constant": true,
        "inputs": [],
        "name": "decimals",
        "outputs": [{ "name": "", "type": "uint8" }],
        "type": "function"
    },
    {
        "constant": true,
        "inputs": [],
        "name": "symbol",
        "outputs": [{ "name": "", "type": "string" }],
        "type": "function"
    },
    {
        "constant": true,
        "inputs": [],
        "name": "name",
        "outputs": [{ "name": "", "type": "string" }],
        "type": "function"
    }
] as const;

// FiatBridge Contract ABI (based on your Solidity contracts)
export const FIAT_BRIDGE_ABI = [
    {
        "inputs": [
            { "name": "token", "type": "address" },
            { "name": "tokenAmount", "type": "uint256" },
            { "name": "fiatAmount", "type": "uint256" },
            { "name": "fiatCurrency", "type": "string" },
            { "name": "transactionId", "type": "string" }
        ],
        "name": "initiateOfframp",
        "outputs": [{ "name": "", "type": "bytes32" }],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            { "name": "_requestId", "type": "bytes32" },
            { "name": "_status", "type": "uint8" },
            { "name": "_externalReference", "type": "string" }
        ],
        "name": "updateRequestStatus",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [{ "name": "_requestId", "type": "bytes32" }],
        "name": "getFiatRequest",
        "outputs": [
            { "name": "user", "type": "address" },
            { "name": "token", "type": "address" },
            { "name": "tokenAmount", "type": "uint256" },
            { "name": "fiatAmount", "type": "uint256" },
            { "name": "fiatCurrency", "type": "string" },
            { "name": "transactionId", "type": "string" },
            { "name": "requestType", "type": "uint8" },
            { "name": "status", "type": "uint8" },
            { "name": "timestamp", "type": "uint256" },
            { "name": "externalReference", "type": "string" }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    // Additional functions  
    {
        "inputs": [{ "name": "_feeRecipient", "type": "address" }],
        "name": "setFeeRecipient",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "feeRecipient",
        "outputs": [{ "name": "", "type": "address" }],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "feePercentage",
        "outputs": [{ "name": "", "type": "uint256" }],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "feeRecipient",
        "outputs": [{ "name": "", "type": "address" }],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "feePercentage",
        "outputs": [{ "name": "", "type": "uint256" }],
        "stateMutability": "view",
        "type": "function"
    }
] as const;

// Contract Addresses (Deployed; defaults to Mantle Sepolia if env not set)
export const ETHEREUM_CONTRACTS = {
    USDT: (process.env.NEXT_PUBLIC_USDT_ADDRESS as `0x${string}`) || '0xdB631831f9007501ddC20A1714356146ef5aAa0b',
    FIAT_BRIDGE: (process.env.NEXT_PUBLIC_FIAT_BRIDGE_ADDRESS as `0x${string}`) || '0xa6daB3779c9A66aE35a7da1bf3E6850f099256A1',
} as const;

// Supported tokens for Ethereum
export const ETHEREUM_TOKENS = {
    USDT: {
        address: ETHEREUM_CONTRACTS.USDT,
        symbol: 'USDT',
        name: 'Tether USD',
        decimals: 6,
        logo_url: 'https://tokens.1inch.io/0xdac17f958d2ee523a2206206994597c13d831ec7.png'
    },
    // Add more tokens as needed
} as const;

// Chain configuration (defaults to Mantle Sepolia testnet 5003)
export const ETHEREUM_CHAIN_CONFIG = {
    chainId: parseInt(process.env.NEXT_PUBLIC_CHAIN_ID || '5003'),
    rpcUrl: process.env.NEXT_PUBLIC_RPC_URL || 'https://rpc.sepolia.mantle.xyz',
} as const;

// Optional: Known chains info (kept for reference)
export const KNOWN_CHAINS = {
    MANTLE_SEPOLIA: {
        id: 5003,
        name: 'Mantle Sepolia',
        rpcUrl: 'https://rpc.sepolia.mantle.xyz',
        explorer: 'https://sepolia.mantlescan.xyz',
    }
} as const;
