'use client'

import { useEffect } from 'react';
import { useMetaMask } from '@/context/MetaMaskContext';
import { ethers } from 'ethers';
import { useToast } from '@/context/ToastContext';
import DocumentRegistryABI from '@/contracts/DocumentRegistry.json';

const EVENTS_CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '';

// NOTE: This is a "Headless Component" - it renders nothing (returns null)
// but manages the side-effect of listening to blockchain events globally.
const ContractEventListener = () => {
    const { provider } = useMetaMask();
    const { showToast } = useToast();

    useEffect(() => {
        if (!provider || !EVENTS_CONTRACT_ADDRESS) return;

        // NOTE: We only need a 'provider' (read-only) to listen to events.
        // No need for a signer since we are not sending transactions here.
        const contract = new ethers.Contract(EVENTS_CONTRACT_ADDRESS, DocumentRegistryABI.abi, provider);

        const handleDocumentStored = (hash: string, signer: string, timestamp: any, signature: any) => {
            console.log("Event received: DocumentStored", hash);
            const shortHash = `${hash.substring(0, 10)}...`;
            const shortSigner = `${signer.substring(0, 6)}...${signer.substring(signer.length - 4)}`;

            showToast('New Document Stored!', {
                description: (
                    <>
                        Hash: {shortHash}<br />
                        Signer: {shortSigner}
                    </>
                ),
                type: 'success',
                duration: 5000,
            });
        };

        contract.on('DocumentStored', handleDocumentStored);

        return () => {
            contract.off('DocumentStored', handleDocumentStored);
        };
    }, [provider, showToast]);

    return null; // Headless component
};

export default ContractEventListener;
