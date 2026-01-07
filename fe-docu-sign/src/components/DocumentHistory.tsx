'use client'

import { useEffect, useState, useCallback } from 'react';
import { Card, Table, Text, Badge, Button, Flex, ScrollArea, IconButton } from '@radix-ui/themes';
import { useContract, DocumentInfo } from '@/hooks/useContract';
import { ReloadIcon } from '@radix-ui/react-icons';

const DocumentHistory = () => {
    const { getDocumentCount, getDocumentHashByIndex, getDocumentInfo } = useContract();

    const [documents, setDocuments] = useState<DocumentInfo[]>([]);
    const [loading, setLoading] = useState(false);
    const [total, setTotal] = useState(0);

    const fetchHistory = useCallback(async () => {
        setLoading(true);
        setDocuments([]);
        try {
            const count = await getDocumentCount();
            setTotal(count);

            const docs: DocumentInfo[] = [];
            // Fetch in reverse order (newest first)
            for (let i = count - 1; i >= 0; i--) {
                const hash = await getDocumentHashByIndex(i);
                if (hash) {
                    const info = await getDocumentInfo(hash);
                    if (info) {
                        docs.push(info);
                    }
                }
            }
            setDocuments(docs);
        } catch (error) {
            console.error("Error fetching history:", error);
        } finally {
            setLoading(false);
        }
    }, [getDocumentCount, getDocumentHashByIndex, getDocumentInfo]);

    useEffect(() => {
        fetchHistory();
    }, [fetchHistory]);

    return (
        <Card>
            <Flex justify="between" align="center" mb="4">
                <Text size="5" weight="bold">Document History ({total})</Text>
                <IconButton variant="soft" onClick={fetchHistory} disabled={loading}>
                    <ReloadIcon />
                </IconButton>
            </Flex>

            <ScrollArea type="auto" scrollbars="horizontal">
                <Table.Root variant="surface">
                    <Table.Header>
                        <Table.Row>
                            <Table.ColumnHeaderCell>Timestamp</Table.ColumnHeaderCell>
                            <Table.ColumnHeaderCell>Signer</Table.ColumnHeaderCell>
                            <Table.ColumnHeaderCell>Document Hash</Table.ColumnHeaderCell>
                            <Table.ColumnHeaderCell>Signature</Table.ColumnHeaderCell>
                        </Table.Row>
                    </Table.Header>

                    <Table.Body>
                        {loading ? (
                            <Table.Row>
                                <Table.Cell colSpan={4} justify="center">
                                    <Text color="gray">Loading history...</Text>
                                </Table.Cell>
                            </Table.Row>
                        ) : documents.length === 0 ? (
                            <Table.Row>
                                <Table.Cell colSpan={4} justify="center">
                                    <Text color="gray">No documents stored yet.</Text>
                                </Table.Cell>
                            </Table.Row>
                        ) : (
                            documents.map((doc) => (
                                <Table.Row key={doc.hash}>
                                    <Table.Cell>
                                        {new Date(Number(doc.timestamp) * 1000).toLocaleString()}
                                    </Table.Cell>
                                    <Table.Cell>
                                        <Badge color="blue" variant="soft">
                                            {doc.signer.substring(0, 6)}...{doc.signer.substring(doc.signer.length - 4)}
                                        </Badge>
                                    </Table.Cell>
                                    <Table.Cell>
                                        <Text size="1" color="gray">
                                            {doc.hash.substring(0, 10)}...
                                        </Text>
                                    </Table.Cell>
                                    <Table.Cell>
                                        <Text size="1" color="gray">
                                            {doc.signature.substring(0, 10)}...
                                        </Text>
                                    </Table.Cell>
                                </Table.Row>
                            ))
                        )}
                    </Table.Body>
                </Table.Root>
            </ScrollArea>
        </Card>
    );
};

export default DocumentHistory;
