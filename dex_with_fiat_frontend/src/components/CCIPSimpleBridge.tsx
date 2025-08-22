'use client';

import { useEffect, useMemo, useState } from 'react';
import { createPublicClient, createWalletClient, custom, http } from 'viem';
import { sepolia, optimismSepolia } from 'viem/chains';
import * as CCIP from '@chainlink/ccip-js';
import { networkConfig } from '@/lib/ccip/networkConfig';
import { ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';

type ChainOpt = { id: number; name: string; value: 'sepolia' | 'optimismSepolia' };
interface WindowWithEthereum extends Window { ethereum?: { request: (args: { method: string; params?: unknown[] }) => Promise<unknown> } }
type HexAddress = `0x${string}`;
interface CCIPClient {
    approveRouter?: (args: {
        client: unknown;
        routerAddress: HexAddress;
        tokenAddress: HexAddress;
        amount: bigint;
        waitForReceipt?: boolean;
    }) => Promise<{ txHash?: HexAddress } | undefined>;
    getFee?: (args: {
        client: unknown;
        routerAddress: HexAddress;
        tokenAddress: HexAddress;
        amount: bigint;
        destinationAccount: HexAddress;
        destinationChainSelector: string;
    }) => Promise<string | number | bigint | undefined>;
    transferTokens?: (args: {
        client: unknown;
        routerAddress: HexAddress;
        tokenAddress: HexAddress;
        amount: bigint;
        destinationAccount: HexAddress;
        destinationChainSelector: string;
    }) => Promise<{ txHash?: HexAddress; messageId?: string } | undefined>;
}
const CHAINS: ChainOpt[] = [
    { id: sepolia.id, name: 'Sepolia', value: 'sepolia' },
    { id: optimismSepolia.id, name: 'Optimism Sepolia', value: 'optimismSepolia' },
];

export function CCIPSimpleBridge({ isDarkMode }: { isDarkMode: boolean }) {
    const ccipClient = useMemo<CCIPClient>(() => {
        const maybe = (CCIP as unknown as { createClient?: () => CCIPClient }).createClient;
        return maybe ? maybe() : {};
    }, []);
    const [account, setAccount] = useState<HexAddress | ''>('');
    const [connecting, setConnecting] = useState(false);
    const [from, setFrom] = useState<ChainOpt>(CHAINS[0]);
    const [to, setTo] = useState<ChainOpt>(CHAINS[1]);
    const [tokenSymbol, setTokenSymbol] = useState('CCIP-BnM');
    const [amount, setAmount] = useState('');
    const [destAccount, setDestAccount] = useState<`0x${string}` | ''>('');
    const [fee, setFee] = useState<string>('');
    const [status, setStatus] = useState<string>('');
    const [loading, setLoading] = useState<null | 'approve' | 'fee' | 'transfer'>(null);

    const token = useMemo(() => networkConfig.tokensList.find((t) => t.symbol === tokenSymbol), [tokenSymbol]);
    const tokenAddressOn = (chainId: number) => token?.address?.[chainId] as HexAddress | undefined;
    const routerAddress = (chainId: number) => networkConfig.routerAddresses[chainId] as HexAddress;
    const chainSelector = (chainId: number) => networkConfig.chainSelectors[chainId] as string;

    const publicClient = useMemo(() => createPublicClient({ chain: from.value === 'sepolia' ? sepolia : optimismSepolia, transport: http() }), [from]);
    const walletClient = useMemo(() => (typeof window !== 'undefined' && (window as WindowWithEthereum).ethereum && account)
        ? createWalletClient({ account: account as HexAddress, chain: from.value === 'sepolia' ? sepolia : optimismSepolia, transport: custom((window as WindowWithEthereum).ethereum!) })
        : null, [from, account]);

    useEffect(() => {
        if (account && !destAccount) setDestAccount(account);
    }, [account, destAccount]);

    const tokens = useMemo(() => (networkConfig.tokensList)
        .filter(t => t.address[from.id] && t.address[to.id])
        .map(t => t.symbol), [from, to]);

    const ensureConnected = async () => {
        if (!(window as WindowWithEthereum).ethereum) {
            setStatus('Please install a wallet like MetaMask.');
            return;
        }
        setConnecting(true);
        try {
            await (window as WindowWithEthereum).ethereum!.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: '0x' + from.id.toString(16) }] });
            const [addr] = await (window as WindowWithEthereum).ethereum!.request({ method: 'eth_requestAccounts' }) as HexAddress[];
            setAccount(addr || '');
        } catch (e) {
            const msg = e instanceof Error ? e.message : String(e);
            setStatus(`Wallet error: ${sanitize(msg)}`);
        } finally {
            setConnecting(false);
        }
    };

    const onApprove = async () => {
        const tokenAddr = tokenAddressOn(from.id);
        if (!walletClient || !tokenAddr || !account) {
            setStatus('Missing wallet, account, or token for selected chain');
            return;
        }
        setLoading('approve');
        setStatus('Approving router to spend tokens...');
        try {
            const wei = toWei(amount);
            const res = await ccipClient.approveRouter?.({
                client: walletClient,
                routerAddress: routerAddress(from.id),
                tokenAddress: tokenAddr,
                amount: wei,
                waitForReceipt: true,
            });
            if (res?.txHash) setStatus(`Approved. Tx: ${res.txHash}`);
            else setStatus('Approve submitted');
        } catch (e) {
            const msg = e instanceof Error ? e.message : String(e);
            setStatus(`Approve failed: ${sanitize(msg)}`);
        } finally {
            setLoading(null);
        }
    };

    const onGetFee = async () => {
        const tokenAddr = tokenAddressOn(from.id);
        if (!tokenAddr) return setStatus('Token not available on selected chain');
        setLoading('fee');
        setStatus('Calculating CCIP fee...');
        try {
            const wei = toWei(amount);
            const f = await ccipClient.getFee?.({
                client: publicClient,
                routerAddress: routerAddress(from.id),
                tokenAddress: tokenAddr,
                amount: wei,
                destinationAccount: (destAccount || account) as `0x${string}`,
                destinationChainSelector: chainSelector(to.id),
            });
            setFee(String(f ?? ''));
            setStatus('Fee calculated');
        } catch (e) {
            const msg = e instanceof Error ? e.message : String(e);
            setStatus(`Fee error: ${sanitize(msg)}`);
        } finally {
            setLoading(null);
        }
    };

    const onTransfer = async () => {
        const tokenAddr = tokenAddressOn(from.id);
        if (!walletClient || !tokenAddr || !account) return setStatus('Missing wallet, account, or token for selected chain');
        setLoading('transfer');
        setStatus('Submitting CCIP transfer...');
        try {
            const wei = toWei(amount);
            const res = await ccipClient.transferTokens?.({
                client: walletClient,
                routerAddress: routerAddress(from.id),
                tokenAddress: tokenAddr,
                amount: wei,
                destinationAccount: (destAccount || account) as `0x${string}`,
                destinationChainSelector: chainSelector(to.id),
            });
            setStatus(`Transfer sent. Tx: ${res?.txHash ?? ''}\nMessage ID: ${res?.messageId ?? ''}`);
        } catch (e) {
            const msg = e instanceof Error ? e.message : String(e);
            setStatus(`Transfer error: ${sanitize(msg)}`);
        } finally {
            setLoading(null);
        }
    };

    return (
        <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="text-sm mb-1 block">From Chain</label>
                    <select className={selectCls(isDarkMode)} value={from.value}
                        onChange={e => {
                            const next = CHAINS.find(c => c.value === (e.target.value as ChainOpt['value']))!;
                            setFrom(next);
                            setTo(CHAINS.find(c => c.value !== next.value)!);
                        }}>
                        {CHAINS.map(c => <option key={c.id} value={c.value}>{c.name}</option>)}
                    </select>
                </div>
                <div>
                    <label className="text-sm mb-1 block">To Chain</label>
                    <select className={selectCls(isDarkMode)} value={to.value}
                        onChange={e => setTo(CHAINS.find(c => c.value === (e.target.value as ChainOpt['value']))!)}>
                        {CHAINS.filter(c => c.value !== from.value).map(c => <option key={c.id} value={c.value}>{c.name}</option>)}
                    </select>
                </div>
                <div>
                    <label className="text-sm mb-1 block">Token</label>
                    <select className={selectCls(isDarkMode)} value={tokenSymbol}
                        onChange={e => setTokenSymbol(e.target.value)}>
                        {tokens.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
                <div>
                    <label className="text-sm mb-1 block">Amount</label>
                    <input className={inputCls(isDarkMode)} placeholder="0.0" value={amount}
                        onChange={e => setAmount(e.target.value)} type="number" min="0" step="0.000001" />
                </div>
                <div className="md:col-span-2">
                    <label className="text-sm mb-1 block">Destination Account</label>
                    <input className={inputCls(isDarkMode)} placeholder="0x..." value={destAccount}
                        onChange={e => setDestAccount(e.target.value as HexAddress | '')} />
                </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={ensureConnected} className={btnCls(isDarkMode)} disabled={connecting}>
                    {connecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                    <span>{account ? 'Wallet Connected' : 'Connect Wallet'}</span>
                </button>
                <button onClick={onApprove} className={btnSecondaryCls(isDarkMode)} disabled={!account || !amount || loading !== null}>
                    {loading === 'approve' ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                    <span>Approve</span>
                </button>
                <button onClick={onGetFee} className={btnSecondaryCls(isDarkMode)} disabled={!amount || loading !== null}>
                    {loading === 'fee' ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                    <span>Get Fee</span>
                </button>
                <button onClick={onTransfer} className={btnPrimaryCls(isDarkMode)} disabled={!account || !amount || loading !== null}>
                    {loading === 'transfer' ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                    <span>Transfer</span>
                </button>
            </div>

            <div className={`mt-3 text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {fee && <div>Estimated Fee: {fee}</div>}
                {status && <div className="whitespace-pre-wrap break-words mt-1">{status}</div>}
            </div>
        </div>
    );
}

function toWei(amount: string): bigint {
    const n = Number(amount || '0');
    return BigInt(Math.floor(n * 1e18));
}
function sanitize(msg: string) { return msg.replace(/[<>]/g, ''); }
function selectCls(isDark: boolean) {
    return `w-full rounded-lg px-3 py-2 border ${isDark ? 'bg-gray-800 border-gray-700 text-gray-100' : 'bg-white border-gray-300 text-gray-900'}`;
}
function inputCls(isDark: boolean) {
    return `w-full rounded-lg px-3 py-2 border ${isDark ? 'bg-gray-800 border-gray-700 text-gray-100 placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'}`;
}
function btnCls(isDark: boolean) {
    return `inline-flex items-center gap-2 px-3 py-2 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700 text-gray-100 hover:bg-gray-700' : 'bg-white border-gray-300 text-gray-800 hover:bg-gray-50'}`;
}
function btnSecondaryCls(isDark: boolean) {
    return `inline-flex items-center gap-2 px-3 py-2 rounded-lg border ${isDark ? 'bg-blue-900/20 border-blue-700 text-blue-300 hover:bg-blue-900/30' : 'bg-blue-50 border-blue-300 text-blue-700 hover:bg-blue-100'}`;
}
function btnPrimaryCls(isDark: boolean) {
    return `inline-flex items-center gap-2 px-3 py-2 rounded-lg border ${isDark ? 'bg-blue-600 border-blue-500 text-white hover:bg-blue-500' : 'bg-blue-600 border-blue-600 text-white hover:bg-blue-700'}`;
}
