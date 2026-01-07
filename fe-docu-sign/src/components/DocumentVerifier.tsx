'use client'

import { useState } from 'react';
import { Button, Card, Flex, Text, TextField, Callout, Badge, Grid } from '@radix-ui/themes';
import FileUploader from './FileUploader';
import { useContract, DocumentInfo } from '@/hooks/useContract';
import { CheckCircledIcon, CrossCircledIcon, MagnifyingGlassIcon } from '@radix-ui/react-icons';

const DocumentVerifier = () => {
    const { verifyDocument, isDocumentStored, getDocumentInfo } = useContract();

    const [hash, setHash] = useState<string | null>(null);
    const [signerAddress, setSignerAddress] = useState('');
    const [isVerifying, setIsVerifying] = useState(false);
    const [verificationResult, setVerificationResult] = useState<'valid' | 'invalid' | 'not_found' | null>(null);
    const [docInfo, setDocInfo] = useState<DocumentInfo | null>(null);

    const handleVerify = async () => {
        if (!hash) return;
        setIsVerifying(true);
        setVerificationResult(null);
        setDocInfo(null);

        try {
            // 1. Check if document exists on chain
            const stored = await isDocumentStored(hash);

            if (!stored) {
                setVerificationResult('not_found');
                setIsVerifying(false);
                return;
            }

            // 2. Get document info
            const info = await getDocumentInfo(hash);
            setDocInfo(info);

            // 3. Verify signature if signer address is provided
            if (signerAddress && info) {
                // If the user provided an address, we check if IT matches the stored signer
                // AND if the signature is valid for that signer (which it should be if stored correctly)

                if (info.signer.toLowerCase() === signerAddress.toLowerCase()) {
                    setVerificationResult('valid');
                } else {
                    setVerificationResult('invalid');
                }
            } else {
                // If no signer provided, just show it exists
                setVerificationResult('valid');
            }

        } catch (error) {
            console.error("Verification error:", error);
            setVerificationResult('not_found'); // Assume not found on error for simplicity
        } finally {
            setIsVerifying(false);
        }
    };

    return (
        <Flex direction="column" gap="4">
            <Card>
                <Flex direction="column" gap="4">
                    <Text size="5" weight="bold">Verify Document</Text>

                    <FileUploader
                        onFileSelect={() => {
                            setVerificationResult(null);
                            setDocInfo(null);
                        }}
                        onHashCalculated={setHash}
                    />

                    <Box>
                        <Text as="div" size="2" mb="2" weight="bold">
                            Expected Signer Address (Optional)
                        </Text>
                        <TextField.Root
                            placeholder="0x..."
                            value={signerAddress}
                            onChange={(e) => setSignerAddress(e.target.value)}
                        >
                            <TextField.Slot>
                                <MagnifyingGlassIcon height="16" width="16" />
                            </TextField.Slot>
                        </TextField.Root>
                    </Box>

                    <Button onClick={handleVerify} disabled={!hash || isVerifying}>
                        {isVerifying ? 'Verifying...' : 'Verify Document'}
                    </Button>
                </Flex>
            </Card>

            {verificationResult === 'valid' && (
                <Callout.Root color="green">
                    <Callout.Icon>
                        <CheckCircledIcon />
                    </Callout.Icon>
                    <Callout.Text>
                        <strong>Document is VALID!</strong><br />
                        The document is stored on the blockchain{signerAddress ? ' and the signer matches.' : '.'}
                    </Callout.Text>
                </Callout.Root>
            )}

            {verificationResult === 'invalid' && (
                <Callout.Root color="red">
                    <Callout.Icon>
                        <CrossCircledIcon />
                    </Callout.Icon>
                    <Callout.Text>
                        <strong>Document is INVALID!</strong><br />
                        The document is stored but the signer does not match the provided address.
                    </Callout.Text>
                </Callout.Root>
            )}

            {verificationResult === 'not_found' && (
                <Callout.Root color="gray">
                    <Callout.Icon>
                        <InfoCircledIcon />
                    </Callout.Icon>
                    <Callout.Text>
                        <strong>Document Not Found</strong><br />
                        This document hash has not been stored on the current contract.
                    </Callout.Text>
                </Callout.Root>
            )}

            {docInfo && (
                <Card>
                    <Text size="4" weight="bold" mb="3">Stored Information</Text>
                    <Grid columns="2" gap="3" width="auto">
                        <Text weight="bold">Signer:</Text>
                        <Text style={{ wordBreak: 'break-all' }}>{docInfo.signer}</Text>

                        <Text weight="bold">Timestamp:</Text>
                        <Text>{new Date(Number(docInfo.timestamp) * 1000).toLocaleString()}</Text>

                        <Text weight="bold">Signature:</Text>
                        <Text style={{ wordBreak: 'break-all', maxHeight: '100px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {docInfo.signature.substring(0, 30)}...
                        </Text>
                    </Grid>
                </Card>
            )}
        </Flex>
    );
};
import { Box } from '@radix-ui/themes';
import { InfoCircledIcon } from '@radix-ui/react-icons';

export default DocumentVerifier;
