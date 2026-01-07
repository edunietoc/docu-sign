import { ethers } from 'ethers';
import { useMetaMask } from '@/context/MetaMaskContext';
import DocumentRegistryABI from '@/contracts/DocumentRegistry.json';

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

    const getContract = (withSigner: boolean = false) => {
        if (!CONTRACT_ADDRESS || CONTRACT_ADDRESS === "0x<dirección-del-contrato>") {
            console.warn("Contract address not set");
            return null;
        }

        // Si necesitamos firmar (escritura) y tenemos un signer, lo usamos
        if (withSigner && signer) {
            return new ethers.Contract(CONTRACT_ADDRESS, DocumentRegistryABI.abi, signer);
        }

        // Si solo leemos o no hay signer, usamos el provider
        if (provider) {
            return new ethers.Contract(CONTRACT_ADDRESS, DocumentRegistryABI.abi, provider);
        }
        return null;
    };

    const storeDocumentHash = async (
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
    };

    const verifyDocument = async (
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
            // If document doesn't exist, it might revert or return false depending on implementation
            // Our contract has a modifier that reverts if it doesn't exist for verify?
            // Actually verifyDocument has `documentExists` modifier, so it reverts if not found.
            console.error("Error verifying document:", error);
            return false;
        }
    };

    const isDocumentStored = async (hash: string): Promise<boolean> => {
        const contract = getContract(false);
        if (!contract) return false;
        try {
            return await contract.isDocumentStored(hash);
        } catch (error) {
            console.error("Error checking document storage:", error);
            return false;
        }
    };

    const getDocumentInfo = async (hash: string): Promise<DocumentInfo | null> => {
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
    };

    const getDocumentCount = async (): Promise<number> => {
        const contract = getContract(false);
        if (!contract) return 0;
        try {
            const count = await contract.getDocumentCount();
            return Number(count);
        } catch (error) {
            console.error("Error getting document count:", error);
            return 0;
        }
    };

    const getDocumentHashByIndex = async (index: number): Promise<string | null> => {
        const contract = getContract(false);
        if (!contract) return null;
        try {
            const hash = await contract.getDocumentHashByIndex(index);
            return hash;
        } catch (error) {
            console.error(`Error getting document at index ${index}:`, error);
            return null;
        }
    };

    return {
        storeDocumentHash,
        verifyDocument,
        isDocumentStored,
        getDocumentInfo,
        getDocumentCount,
        getDocumentHashByIndex
    };
};
