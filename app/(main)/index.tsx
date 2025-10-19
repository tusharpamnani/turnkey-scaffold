import { StyleSheet, ScrollView, TouchableOpacity, Alert } from "react-native";

import { HelloWave } from "@/components/hello-wave";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useTurnkey } from "@turnkey/react-native-wallet-kit";

export default function HomeScreen() {
  const {
    logout,
    session,
    wallets,
    createWallet,
    createWalletAccounts,
    refreshWallets,
    signMessage,
    exportWallet,
    exportWalletAccount,
  } = useTurnkey();

  const handleLogout = async () => {
    await logout();
  };

  const handleCreateWallet = async () => {
    try {
      const walletId = await createWallet({
        walletName: `Wallet ${wallets.length + 1}`,
        accounts: ["ADDRESS_FORMAT_ETHEREUM","ADDRESS_FORMAT_SOLANA", "ADDRESS_FORMAT_APTOS"],
      });
      console.log("Wallet created:", walletId);
      await refreshWallets();
    } catch (error) {
      console.error("Error creating wallet:", error);
    }
  };

  const handleCreateAccount = async () => {
    if (wallets.length === 0) {
      alert("Please create a wallet first");
      return;
    }

    try {
      const addresses = await createWalletAccounts({
        walletId: wallets[0].walletId,
        accounts: ["ADDRESS_FORMAT_ETHEREUM"],
      });
      console.log("Account created:", addresses);
      await refreshWallets();
    } catch (error) {
      console.error("Error creating account:", error);
    }
  };

  const handleSignMessage = async (account: any) => {
    try {
      const message = "Hello, Turnkey!";
      const signature = await signMessage({
        walletAccount: account,
        message,
      });
      console.log("Message signed:", signature);
      Alert.alert(
        "Success",
        `Message signed successfully!\n\nSignature: ${signature.r}...`,
        [{ text: "OK" }],
      );
    } catch (error) {
      console.error("Error signing message:", error);
      Alert.alert("Error", "Failed to sign message");
    }
  };

  const handleExportWallet = async (walletId: string) => {
    try {
      const exportedWalletMnemonic = await exportWallet({
        walletId,
      });
      console.log("Wallet mnemonic:", exportedWalletMnemonic);
      Alert.alert(
        "Success",
        "Wallet exported successfully!\n\nMnemonic: " + exportedWalletMnemonic,
        [{ text: "OK" }],
      );
    } catch (error) {
      console.error("Error exporting wallet:", error);
      Alert.alert("Error", "Failed to export wallet");
    }
  };

  const handleExportAccount = async (address: string) => {
    try {
      const exportedAccountPrivateKey = await exportWalletAccount({
        address,
      });
      console.log("Exported account private key:", exportedAccountPrivateKey);
      Alert.alert(
        "Success",
        "Account exported successfully!\n\nPrivate Key: " +
          exportedAccountPrivateKey,
        [{ text: "OK" }],
      );
    } catch (error) {
      console.error("Error exporting account:", error);
      Alert.alert("Error", "Failed to export account");
    }
  };

  // Calculate session expiry date
  const getExpiryDate = () => {
    if (session?.expiry) {
      const date = new Date(session.expiry * 1000);
      return date.toLocaleString();
    }
    return "N/A";
  };

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.content}>
        <ThemedView style={styles.titleContainer}>
          <ThemedText type="title">Welcome!</ThemedText>
          <HelloWave />
        </ThemedView>

        {/* Session Details Section */}
        {session && (
          <ThemedView style={styles.sessionContainer}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Session Details
            </ThemedText>
            <ThemedView style={styles.sessionInfo}>
              <ThemedView style={styles.infoRow}>
                <ThemedText style={styles.infoLabel}>Organization ID</ThemedText>
                <ThemedText style={styles.infoValue}>
                  {session.organizationId || "N/A"}
                </ThemedText>
              </ThemedView>
              <ThemedView style={styles.infoRow}>
                <ThemedText style={styles.infoLabel}>User ID</ThemedText>
                <ThemedText style={styles.infoValue}>
                  {session.userId || "N/A"}
                </ThemedText>
              </ThemedView>
              <ThemedView style={styles.infoRow}>
                <ThemedText style={styles.infoLabel}>Expires</ThemedText>
                <ThemedText style={styles.infoValue}>
                  {getExpiryDate()}
                </ThemedText>
              </ThemedView>
              <ThemedView style={styles.infoRow}>
                <ThemedText style={styles.infoLabel}>Type</ThemedText>
                <ThemedText style={styles.infoValue}>
                  {session.sessionType || "N/A"}
                </ThemedText>
              </ThemedView>
            </ThemedView>

            {/* Logout Button */}
            <TouchableOpacity
              style={styles.logoutButton}
              onPress={handleLogout}
              activeOpacity={0.8}
            >
              <ThemedText style={styles.logoutButtonText}>Logout</ThemedText>
            </TouchableOpacity>
          </ThemedView>
        )}

        {/* Wallets Section */}
        <ThemedView style={styles.walletsContainer}>
          <ThemedView style={styles.walletHeader}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Your Wallets
            </ThemedText>
            {wallets && wallets.length > 0 && (
              <ThemedView style={styles.walletCount}>
                <ThemedText style={styles.walletCountText}>
                  {wallets.length}
                </ThemedText>
              </ThemedView>
            )}
          </ThemedView>

          {/* Wallet Actions */}
          <ThemedView style={styles.walletActions}>
            <TouchableOpacity
              style={styles.createWalletButton}
              onPress={handleCreateWallet}
              activeOpacity={0.8}
            >
              <ThemedText style={styles.createWalletButtonText}>
                + Create Wallet
              </ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.createAccountButton}
              onPress={handleCreateAccount}
              activeOpacity={0.8}
            >
              <ThemedText style={styles.createAccountButtonText}>
                + Add Account
              </ThemedText>
            </TouchableOpacity>
          </ThemedView>

          {/* Wallets List */}
          {wallets && wallets.length > 0 ? (
            <ThemedView style={styles.walletsList}>
              {wallets.map((wallet) => (
                <ThemedView key={wallet.walletId} style={styles.walletItem}>
                  {/* Wallet Header with Export Button */}
                  <ThemedView style={styles.walletItemHeader}>
                    <ThemedView style={styles.walletInfo}>
                      <ThemedText style={styles.walletName}>
                        {wallet.walletName || "Unnamed Wallet"}
                      </ThemedText>
                      <ThemedText style={styles.walletId}>
                        {wallet.walletId.slice(0, 8)}...{wallet.walletId.slice(-6)}
                      </ThemedText>
                    </ThemedView>
                    <TouchableOpacity
                      style={styles.walletExportButton}
                      onPress={() => handleExportWallet(wallet.walletId)}
                      activeOpacity={0.8}
                    >
                      <ThemedText style={styles.walletExportButtonText}>
                        Export
                      </ThemedText>
                    </TouchableOpacity>
                  </ThemedView>

                  {/* Wallet Accounts */}
                  {wallet.accounts && wallet.accounts.length > 0 && (
                    <ThemedView style={styles.accountsList}>
                      <ThemedText style={styles.accountsHeader}>
                        Accounts ({wallet.accounts.length})
                      </ThemedText>
                      {wallet.accounts.map((account, index) => {
                        return (
                          <ThemedView key={index} style={styles.accountCard}>
                            <ThemedView style={styles.accountInfo}>
                              <ThemedText style={styles.accountLabel}>
                                Account {index + 1}
                              </ThemedText>
                              <ThemedText style={styles.accountAddress}>
                                {account.address.slice(0, 6)}...
                                {account.address.slice(-4)}
                              </ThemedText>
                            </ThemedView>
                            <ThemedView style={styles.accountButtons}>
                              <TouchableOpacity
                                style={styles.signButton}
                                onPress={() => handleSignMessage(account)}
                                activeOpacity={0.8}
                              >
                                <ThemedText style={styles.signButtonText}>
                                  Sign
                                </ThemedText>
                              </TouchableOpacity>
                              <TouchableOpacity
                                style={styles.exportButton}
                                onPress={() =>
                                  handleExportAccount(account.address)
                                }
                                activeOpacity={0.8}
                              >
                                <ThemedText style={styles.exportButtonText}>
                                  Export
                                </ThemedText>
                              </TouchableOpacity>
                            </ThemedView>
                          </ThemedView>
                        );
                      })}
                    </ThemedView>
                  )}
                </ThemedView>
              ))}
            </ThemedView>
          ) : (
            <ThemedView style={styles.emptyState}>
              <ThemedText style={styles.emptyStateTitle}>
                No wallets yet
              </ThemedText>
              <ThemedText style={styles.emptyStateText}>
                Create your first wallet to get started with secure crypto management
              </ThemedText>
            </ThemedView>
          )}
        </ThemedView>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  sessionContainer: {
    backgroundColor: "rgba(0, 0, 0, 0.03)",
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    gap: 16,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.06)",
  },
  sessionInfo: {
    gap: 12,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  infoLabel: {
    fontSize: 14,
    opacity: 0.6,
    fontWeight: "500",
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "600",
    maxWidth: "60%",
    textAlign: "right",
  },
  logoutButton: {
    backgroundColor: "#ef4444",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 4,
    shadowColor: "#ef4444",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  logoutButtonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 16,
    letterSpacing: 0.5,
  },
  walletsContainer: {
    backgroundColor: "rgba(0, 0, 0, 0.03)",
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    gap: 16,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.06)",
  },
  walletHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  walletCount: {
    backgroundColor: "#10b981",
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  walletCountText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
  },
  walletActions: {
    flexDirection: "row",
    gap: 12,
  },
  createWalletButton: {
    flex: 1,
    backgroundColor: "#10b981",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#10b981",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  createWalletButtonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
    letterSpacing: 0.3,
  },
  createAccountButton: {
    flex: 1,
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#10b981",
  },
  createAccountButtonText: {
    color: "#10b981",
    fontWeight: "700",
    fontSize: 15,
    letterSpacing: 0.3,
  },
  walletsList: {
    gap: 16,
  },
  walletItem: {
    backgroundColor: "#ffffff",
    padding: 18,
    borderRadius: 14,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.05)",
  },
  walletItemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.08)",
  },
  walletInfo: {
    flex: 1,
    gap: 4,
  },
  walletName: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1f2937",
  },
  walletId: {
    fontSize: 12,
    opacity: 0.5,
    fontFamily: "monospace",
    marginTop: 2,
  },
  walletExportButton: {
    backgroundColor: "#f0fdf4",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#10b981",
  },
  walletExportButtonText: {
    color: "#10b981",
    fontSize: 14,
    fontWeight: "700",
  },
  accountsList: {
    gap: 12,
    paddingTop: 4,
  },
  accountsHeader: {
    fontSize: 13,
    fontWeight: "700",
    opacity: 0.6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  accountCard: {
    backgroundColor: "#f9fafb",
    padding: 16,
    borderRadius: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.06)",
  },
  accountInfo: {
    gap: 6,
  },
  accountLabel: {
    fontSize: 13,
    fontWeight: "600",
    opacity: 0.6,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  accountAddress: {
    fontSize: 15,
    fontFamily: "monospace",
    color: "#1f2937",
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  accountButtons: {
    flexDirection: "row",
    gap: 10,
  },
  signButton: {
    flex: 1,
    backgroundColor: "#3b82f6",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    shadowColor: "#3b82f6",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  signButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  exportButton: {
    flex: 1,
    backgroundColor: "#ffffff",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#10b981",
  },
  exportButtonText: {
    color: "#10b981",
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 20,
    gap: 8,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: "700",
    opacity: 0.8,
    marginBottom: 4,
  },
  emptyStateText: {
    fontSize: 14,
    opacity: 0.5,
    textAlign: "center",
    lineHeight: 20,
  },
});