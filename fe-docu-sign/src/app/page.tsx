'use client'

import { useState } from "react";
import styles from "./page.module.css";
import { ThemePanel, Tabs, Box, Text, Flex, Button, DropdownMenu, Container, Heading } from "@radix-ui/themes";
import { useMetaMask } from "@/context/MetaMaskContext";
import FileUploader from "@/components/FileUploader";
import DocumentSigner from "@/components/DocumentSigner";
import DocumentVerifier from "@/components/DocumentVerifier";
import DocumentHistory from "@/components/DocumentHistory";
import { GitHubLogoIcon } from "@radix-ui/react-icons";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [hash, setHash] = useState<string | null>(null);
  const { wallets, connect, connectedWallet, isConnected } = useMetaMask();

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <Container size="3">
          {/* Header */}
          <Flex justify="between" align="center" mb="6">
            <Flex direction="column">
              <Heading size="8">ETH Document Registry</Heading>
              <Text color="gray">Sign, Store, and Verify documents on the Blockchain</Text>
            </Flex>

            <Flex gap="3" align="center">
              <Button variant="ghost" color="gray" onClick={() => window.open('https://github.com', '_blank')}>
                <GitHubLogoIcon width="20" height="20" />
              </Button>

              {isConnected && connectedWallet ? (
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger>
                    <Button variant="soft" color="green">
                      {`🟢 ${connectedWallet.address.substring(0, 6)}...${connectedWallet.address.substring(connectedWallet.address.length - 4)}`}
                      <DropdownMenu.TriggerIcon />
                    </Button>
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Content>
                    <DropdownMenu.Label>Select Wallet</DropdownMenu.Label>
                    {wallets.map((wallet, index) => (
                      <DropdownMenu.Item key={wallet.address} onClick={() => connect(index)}>
                        {`Wallet ${index}: ${wallet.address.substring(0, 6)}...`}
                      </DropdownMenu.Item>
                    ))}
                    <DropdownMenu.Separator />
                    <DropdownMenu.Item color="red">Disconnect</DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Root>
              ) : (
                <Button onClick={() => connect(0)}>Connect Wallet</Button>
              )}
            </Flex>
          </Flex>

          {/* Main Content */}
          <Flex direction="column" gap="5" width="100%">
            <Tabs.Root defaultValue="upload">
              <Tabs.List>
                <Tabs.Trigger value="upload">Upload & Sign</Tabs.Trigger>
                <Tabs.Trigger value="verify">Verify Document</Tabs.Trigger>
                <Tabs.Trigger value="history">History</Tabs.Trigger>
              </Tabs.List>

              <Box pt="3">

                {/* UPLOAD TAB */}
                <Tabs.Content value="upload">
                  <Flex direction="column" gap="4">
                    <Text size="2" color="gray" mb="2">
                      Upload a document to calculate its hash. Sign it with your wallet and store the proof on-chain.
                    </Text>

                    <FileUploader
                      onFileSelect={setFile}
                      onHashCalculated={setHash}
                    />

                    {file && hash && (
                      <DocumentSigner file={file} hash={hash} />
                    )}
                  </Flex>
                </Tabs.Content>

                {/* VERIFY TAB */}
                <Tabs.Content value="verify">
                  <DocumentVerifier />
                </Tabs.Content>

                {/* HISTORY TAB */}
                <Tabs.Content value="history">
                  <DocumentHistory />
                </Tabs.Content>

              </Box>
            </Tabs.Root>
          </Flex>
        </Container>
        <ThemePanel />
      </main>
    </div>
  );
}
