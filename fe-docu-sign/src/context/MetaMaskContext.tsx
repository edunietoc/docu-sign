'use client'

import { createContext, FC, ReactNode, useState, useContext, useEffectEvent, useEffect } from "react";
import { ethers, JsonRpcProvider, Wallet, HDNodeWallet, Signer } from "ethers";

interface IWallet {
    address: string;
    privateKey: string;
}

interface IMetaMaskContext {
    wallets: IWallet[];
    provider: JsonRpcProvider | null;
    signer: Signer | null;
    connectedWallet: IWallet | null;
    isConnected: boolean;
    connect: (walletIndex: number) => void;
    disconnect: () => void;
    signMessage: (message: string) => Promise<string | undefined>;
    getSigner: () => Signer | null;
    switchWallet: (walletIndex: number) => void;
}

const initialState: IMetaMaskContext = {
    wallets: [],
    provider: null,
    signer: null,
    connectedWallet: null,
    isConnected: false,
    connect: () => { },
    disconnect: () => { },
    signMessage: async () => undefined,
    getSigner: () => null,
    switchWallet: () => { },
}



const MetaMaskContext = createContext<IMetaMaskContext>(initialState);

interface Props {
    children: ReactNode;
}

const ANVIL_MNEMONIC = process.env.NEXT_PUBLIC_MNEMONIC || "";
const ANVIL_WALLETS: IWallet[] = Array.from({ length: 10 }, (_, i) => {
    const path = `m/44'/60'/0'/0/${i}`;
    const wallet = HDNodeWallet.fromPhrase(ANVIL_MNEMONIC, undefined, path);
    return { address: wallet.address, privateKey: wallet.privateKey };
});

const provider = new ethers.JsonRpcProvider('http://localhost:8545');

const MetaMaskContextProvider: FC<Props> = ({ children }) => {


    const [signer, setSigner] = useState<Signer | null>(null);
    const [connectedWallet, setConnectedWallet] = useState<IWallet | null>(null);
    const [isConnected, setIsConnected] = useState(false);


    useEffect(() => {

        connect(0);

    }, []);



    const connect = (walletIndex: number) => {
        if (walletIndex >= 0 && walletIndex < ANVIL_WALLETS.length) {
            const walletData = ANVIL_WALLETS[walletIndex];
            const wallet = new Wallet(walletData.privateKey, provider);
            setSigner(wallet);
            setConnectedWallet(walletData);
            setIsConnected(true);
        } else {
            console.error("Invalid wallet index");
        }
    };

    const disconnect = () => {
        setSigner(null);
        setConnectedWallet(null);
        setIsConnected(false);
    };

    const signMessage = async (message: string) => {
        if (signer) {
            try {

                const signature = await signer.signMessage(message);
                return signature;
            } catch (error) {
                console.error("Error signing message:", error);
            }
        }
    };

    const getSigner = () => {
        return signer;
    };

    const switchWallet = (walletIndex: number) => {
        connect(walletIndex);
    };

    const value = {
        wallets: ANVIL_WALLETS,
        provider,
        signer,
        connectedWallet,
        isConnected,
        connect,
        disconnect,
        signMessage,
        getSigner,
        switchWallet,
    };

    return (
        <MetaMaskContext.Provider value={value}>
            {children}
        </MetaMaskContext.Provider>
    );
};

export const useMetaMask = () => useContext(MetaMaskContext)!;

export default MetaMaskContextProvider;

export { MetaMaskContext }