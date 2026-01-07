'use client';

import { useState, useCallback, DragEvent } from 'react';
import { Box, Card, Text, Button, Flex, Heading } from '@radix-ui/themes';
import { UploadIcon, FileIcon, Cross2Icon } from '@radix-ui/react-icons';

interface DropZoneProps {
    file: File | null;
    onFile: (file: File | null) => void;
}

const DropZone = ({ file, onFile }: DropZoneProps) => {

    const [isOver, setIsOver] = useState(false);

    const handleDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsOver(true);
    }, []);

    const handleDragLeave = useCallback((event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsOver(false);
    }, []);

    const handleDrop = useCallback((event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsOver(false);
        if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
            onFile(event.dataTransfer.files[0]);
        }
    }, [onFile]);

    const handleReset = () => {
        onFile(null);
    };

    return (
        <Card
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            style={{
                border: `2px dashed var(--gray-a7)`,
                backgroundColor: isOver ? 'var(--accent-a3)' : 'var(--gray-a1)',
                transition: 'background-color 0.2s ease',
                padding: 'var(--space-5)',
            }}
        >
            <Flex direction="column" align="center" gap="3">
                {file ? (
                    <>
                        <Flex align="center" gap="2">
                            <FileIcon width="24" height="24" />
                            <Text size="3" weight="medium">{file.name}</Text>
                        </Flex>
                        <Button color="gray" variant="soft" onClick={handleReset}>
                            <Cross2Icon />
                            Reset
                        </Button>
                    </>
                ) : (
                    <>
                        <Box mb="2">
                            <UploadIcon width="32" height="32" color="var(--gray-a11)" />
                        </Box>
                        <Heading size="4" align="center">Drag and drop your file here</Heading>
                        <Text size="2" color="gray">
                            or click to select a file (functionality not implemented)
                        </Text>
                    </>
                )}
            </Flex>
        </Card>
    );
};

export default DropZone;