import { ethers } from 'ethers';
import { useMetaMask } from '@/context/MetaMaskContext';
import DocumentRegistryABI from '@/contracts/DocumentRegistry.json';
import { useCallback } from 'react';

// NOTE: This address should be updated in .env.local after deployment
const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '';

export interface DocumentInfo {
    hash: string;
    timestamp: string; // Returning as string to avoid BigInt issues in UI
    signer: string;
    signature: string;
}

export const useContract = () => {
    const { provider, signer } = useMetaMask();

    // NOTE: useCallback is used here to prevent infinite re-renders. 
    // Since this function is a dependency in other hooks (like DocumentHistory), 
    // we need it to remain stable across renders unless provider/signer changes.
    const getContract = useCallback((withSigner: boolean = false) => {
        if (!CONTRACT_ADDRESS || CONTRACT_ADDRESS === "0x<dirección-del-contrato>") {
            console.warn("Contract address not set");
            return null;
        }

        // NOTE: differentiating between 'signer' (write access) and 'provider' (read-only).
        // If we need to send a transaction (write), we MUST use a signer.
        if (withSigner && signer) {
            return new ethers.Contract(CONTRACT_ADDRESS, DocumentRegistryABI.abi, signer);
        }

        // NOTE: For 'view' functions, a provider is sufficient and doesn't require user approval.
        if (provider) {
            return new ethers.Contract(CONTRACT_ADDRESS, DocumentRegistryABI.abi, provider);
        }
        return null;
    }, [provider, signer]);

    const storeDocumentHash = useCallback(async (
        hash: string,
        timestamp: number,
        signature: string,
        signerAddress: string
    ) => {
        const contract = getContract(true);
        if (!contract) throw new Error("Contract not initialized");

        try {
            const tx = await contract.storeDocumentHash(hash, timestamp, signature, signerAddress);
            return tx; // Return tx to wait for it in the component
        } catch (error) {
            console.error("Error storing document:", error);
            throw error;
        }
    }, [getContract]);

    const verifyDocument = useCallback(async (
        hash: string,
        signerAddress: string,
        signature: string
    ): Promise<boolean> => {
        const contract = getContract(false);
        if (!contract) return false;

        try {
            const isValid = await contract.verifyDocument(hash, signerAddress, signature);
            return isValid;
        } catch (error) {
            console.error("Error verifying document:", error);
            return false;
        }
    }, [getContract]);

    const isDocumentStored = useCallback(async (hash: string): Promise<boolean> => {
        const contract = getContract(false);
        if (!contract) return false;
        try {
            return await contract.isDocumentStored(hash);
        } catch (error) {
            console.error("Error checking document storage:", error);
            return false;
        }
    }, [getContract]);

    const getDocumentInfo = useCallback(async (hash: string): Promise<DocumentInfo | null> => {
        const contract = getContract(false);
        if (!contract) return null;
        try {
            const result = await contract.getDocumentInfo(hash);
            // Result is a struct/array. 
            // struct Document { bytes32 hash; uint256 timestamp; address signer; bytes signature; }
            return {
                hash: result[0],
                timestamp: result[1].toString(),
                signer: result[2],
                signature: result[3]
            };
        } catch (error) {
            console.error("Error getting document info:", error);
            return null;
        }
    }, [getContract]);

    const getDocumentCount = useCallback(async (): Promise<number> => {
        const contract = getContract(false);
        if (!contract) return 0;
        try {
            const count = await contract.getDocumentCount();
            return Number(count);
        } catch (error) {
            console.error("Error getting document count:", error);
            return 0;
        }
    }, [getContract]);

    const getDocumentHashByIndex = useCallback(async (index: number): Promise<string | null> => {
        const contract = getContract(false);
        if (!contract) return null;
        try {
            const hash = await contract.getDocumentHashByIndex(index);
            return hash;
        } catch (error) {
            console.error(`Error getting document at index ${index}:`, error);
            return null;
        }
    }, [getContract]);

    return {
        storeDocumentHash,
        verifyDocument,
        isDocumentStored,
        getDocumentInfo,
        getDocumentCount,
        getDocumentHashByIndex
    };
};
