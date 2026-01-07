import { ethers } from 'ethers';
import { useState } from 'react';
import { Box, Card, Flex, Text, Code } from '@radix-ui/themes';
import DropZone from './dropZone';

interface FileUploaderProps {
    onFileSelect: (file: File | null) => void;
    onHashCalculated: (hash: string | null) => void;
}

const FileUploader = ({ onFileSelect, onHashCalculated }: FileUploaderProps) => {
    const [file, setFile] = useState<File | null>(null);
    const [hash, setHash] = useState<string | null>(null);

    const handleFileChange = (newFile: File | null) => {
        setFile(newFile);
        onFileSelect(newFile);
        setHash(null);
        onHashCalculated(null);

        if (newFile) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target?.result) {
                    const fileBytes = new Uint8Array(event.target.result as ArrayBuffer);

                    // NOTE: Calculate the Keccak-256 hash of the file content.
                    // This hash is what gets stored on the blockchain, not the file itself.
                    const calculatedHash = ethers.keccak256(fileBytes);
                    setHash(calculatedHash);
                    onHashCalculated(calculatedHash);
                }
            };
            reader.readAsArrayBuffer(newFile);
        }
    };

    return (
        <Flex direction="column" gap="4">
            <DropZone file={file} onFile={handleFileChange} />

            {file && hash && (
                <Card>
                    <Flex direction="column" gap="2">
                        <Text weight="bold">File Details</Text>
                        <Flex gap="2">
                            <Text color="gray">Name:</Text>
                            <Text>{file.name}</Text>
                        </Flex>
                        <Flex gap="2">
                            <Text color="gray">Size:</Text>
                            <Text>{(file.size / 1024).toFixed(2)} KB</Text>
                        </Flex>
                        <Flex direction="column" gap="1">
                            <Text color="gray">Document Hash (Keccak-256):</Text>
                            <Code style={{ wordBreak: 'break-all' }}>{hash}</Code>
                        </Flex>
                    </Flex>
                </Card>
            )}
        </Flex>
    );
};

export default FileUploader;
