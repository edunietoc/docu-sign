'use client'

import { useState } from 'react';
import { Button, Card, Flex, Text, AlertDialog, Callout, Link, Code } from '@radix-ui/themes';
import { useMetaMask } from '@/context/MetaMaskContext';
import { useContract } from '@/hooks/useContract';
import { CheckCircledIcon, InfoCircledIcon } from '@radix-ui/react-icons';

interface DocumentSignerProps {
    hash: string;
    file: File;
}

const DocumentSigner = ({ hash, file }: DocumentSignerProps) => {
    const { signMessage, isConnected, connectedWallet } = useMetaMask();
    const { storeDocumentHash } = useContract();

    const [signature, setSignature] = useState<string | null>(null);
    const [isSigning, setIsSigning] = useState(false);
    const [isStoring, setIsStoring] = useState(false);
    const [txHash, setTxHash] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleSign = async () => {
        if (!hash) return;
        setIsSigning(true);
        setError(null);
        try {
            // In a real app we might want to sign the raw bytes or the hash. 
            // The requirement says "Sign digitalmente el hash del documento"
            // signMessage in ethers usually prefixes the message. 
            // passing the hash string is fine as long as verification does the same.
            const sig = await signMessage(hash);
            if (sig) {
                setSignature(sig);
            }
        } catch (err: any) {
            console.error("Signing error:", err);
            setError(err.message || "Failed to sign document");
        } finally {
            setIsSigning(false);
        }
    };

    const handleStore = async () => {
        if (!hash || !signature || !connectedWallet) return;
        setIsStoring(true);
        setError(null);
        try {
            // Timestamp in seconds
            const timestamp = Math.floor(Date.now() / 1000);

            const tx = await storeDocumentHash(hash, timestamp, signature, connectedWallet.address);
            setTxHash(tx.hash);
        } catch (err: any) {
            console.error("Storage error:", err);
            // Extract revert reason if possible
            let msg = err.message || "Failed to store document";
            if (msg.includes("Document already exists")) {
                msg = "Document already exists on blockchain!";
            }
            setError(msg);
        } finally {
            setIsStoring(false);
        }
    };

    if (!isConnected) {
        return (
            <Callout.Root color="amber">
                <Callout.Icon>
                    <InfoCircledIcon />
                </Callout.Icon>
                <Callout.Text>
                    Please connect your wallet to sign documents.
                </Callout.Text>
            </Callout.Root>
        )
    }

    return (
        <Card>
            <Flex direction="column" gap="4">
                <Text size="5" weight="bold">Sign & Store</Text>

                {!signature ? (
                    <AlertDialog.Root>
                        <AlertDialog.Trigger>
                            <Button size="3" disabled={isSigning}>
                                {isSigning ? 'Signing...' : 'Sign Document'}
                            </Button>
                        </AlertDialog.Trigger>
                        <AlertDialog.Content maxWidth="450px">
                            <AlertDialog.Title>Confirm Signature</AlertDialog.Title>
                            <AlertDialog.Description size="2">
                                You are about to sign the following document hash with your wallet provided by Anvil:
                                <br /><br />
                                <Code>{hash}</Code>
                                <br /><br />
                                File: <strong>{file.name}</strong>
                            </AlertDialog.Description>

                            <Flex gap="3" mt="4" justify="end">
                                <AlertDialog.Cancel>
                                    <Button variant="soft" color="gray">Cancel</Button>
                                </AlertDialog.Cancel>
                                <AlertDialog.Action>
                                    <Button variant="solid" color="blue" onClick={handleSign}>
                                        Sign
                                    </Button>
                                </AlertDialog.Action>
                            </Flex>
                        </AlertDialog.Content>
                    </AlertDialog.Root>
                ) : (
                    <Callout.Root color="green">
                        <Callout.Icon>
                            <CheckCircledIcon />
                        </Callout.Icon>
                        <Callout.Text>
                            Document signed successfully!
                        </Callout.Text>
                    </Callout.Root>
                )}

                {signature && !txHash && (
                    <AlertDialog.Root>
                        <AlertDialog.Trigger>
                            <Button size="3" color="green" disabled={isStoring}>
                                {isStoring ? 'Storing...' : 'Store on Blockchain'}
                            </Button>
                        </AlertDialog.Trigger>
                        <AlertDialog.Content maxWidth="450px">
                            <AlertDialog.Title>Store on Blockchain</AlertDialog.Title>
                            <AlertDialog.Description size="2">
                                This will create a permanent record on the Ethereum blockchain.
                                <br /><br />
                                <strong>Gas fees will apply.</strong>
                            </AlertDialog.Description>

                            <Flex gap="3" mt="4" justify="end">
                                <AlertDialog.Cancel>
                                    <Button variant="soft" color="gray">Cancel</Button>
                                </AlertDialog.Cancel>
                                <AlertDialog.Action>
                                    <Button variant="solid" color="green" onClick={handleStore}>
                                        Confirm Transaction
                                    </Button>
                                </AlertDialog.Action>
                            </Flex>
                        </AlertDialog.Content>
                    </AlertDialog.Root>
                )}

                {txHash && (
                    <Callout.Root color="blue">
                        <Callout.Icon>
                            <InfoCircledIcon />
                        </Callout.Icon>
                        <Callout.Text>
                            Transaction submitted! Hash: <br />
                            <Code style={{ wordBreak: 'break-all' }}>{txHash}</Code>
                        </Callout.Text>
                    </Callout.Root>
                )}

                {error && (
                    <Callout.Root color="red">
                        <Callout.Icon>
                            <InfoCircledIcon />
                        </Callout.Icon>
                        <Callout.Text>
                            {error}
                        </Callout.Text>
                    </Callout.Root>
                )}
            </Flex>
        </Card>
    );
};



export default DocumentSigner;
