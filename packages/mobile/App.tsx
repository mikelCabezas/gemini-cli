import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StatusBar,
  ScrollView,
  ListRenderItemInfo
} from "react-native";
import { AntiGravitySDK, RepositoryInfo, RemoteExecutionResult } from "@antigravity/sdk";

export default function App() {
  const [token, setToken] = useState("");
  const [isSavedToken, setIsSavedToken] = useState(false);
  const [repos, setRepos] = useState<RepositoryInfo[]>([]);
  const [selectedRepo, setSelectedRepo] = useState<RepositoryInfo | null>(null);
  const [command, setCommand] = useState("");
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<RemoteExecutionResult[]>([]);

  const handleSaveToken = () => {
    if (!token.trim()) {
      Alert.alert("Error", "Please enter a valid GitHub Token.");
      return;
    }
    setIsSavedToken(true);
    fetchRepositories(token.trim());
  };

  const fetchRepositories = async (ghToken: string) => {
    setLoading(true);
    try {
      const sdk = new AntiGravitySDK({ githubToken: ghToken });
      const userRepos = await sdk.listUserRepositories();
      setRepos(userRepos);
    } catch (err: any) {
      Alert.alert("Error fetching repos", err.message || "Failed to load GitHub repositories.");
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteCommand = async () => {
    if (!selectedRepo) {
      Alert.alert("Notice", "Please select a repository first.");
      return;
    }
    if (!command.trim()) {
      Alert.alert("Notice", "Please enter a command or prompt.");
      return;
    }

    setLoading(true);
    try {
      const sdk = new AntiGravitySDK({ githubToken: token });
      const result = await sdk.executeRemoteCommand({
        repo: selectedRepo.fullName,
        command: command.trim()
      });

      setLogs((prev) => [result, ...prev]);
      setCommand("");
    } catch (err: any) {
      Alert.alert("Execution Error", err.message || "Failed to execute remote command.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Text style={styles.headerTitle}>Anti Gravity Remote</Text>
      <Text style={styles.subTitle}>Control your projects remotely via GitHub & Anti Gravity SDK</Text>

      {/* GitHub Token Config */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>GitHub Integration Token</Text>
        <TextInput
          style={styles.input}
          placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
          placeholderTextColor="#6C7086"
          value={token}
          onChangeText={setToken}
          secureTextEntry
        />
        <TouchableOpacity style={styles.button} onPress={handleSaveToken}>
          <Text style={styles.buttonText}>{isSavedToken ? "Update Token" : "Connect GitHub"}</Text>
        </TouchableOpacity>
      </View>

      {loading && <ActivityIndicator size="large" color="#89B4FA" style={{ marginVertical: 12 }} />}

      {/* Repository Selection */}
      {isSavedToken && (
        <View style={[styles.card, { maxHeight: 220 }]}>
          <Text style={styles.cardTitle}>Select Remote Repository</Text>
          {repos.length === 0 && !loading ? (
            <Text style={styles.emptyText}>No repositories loaded.</Text>
          ) : (
            <FlatList
              data={repos}
              keyExtractor={(item: RepositoryInfo) => item.id.toString()}
              renderItem={({ item }: ListRenderItemInfo<RepositoryInfo>) => (
                <TouchableOpacity
                  style={[
                    styles.repoItem,
                    selectedRepo?.id === item.id && styles.repoItemSelected
                  ]}
                  onPress={() => setSelectedRepo(item)}
                >
                  <Text style={styles.repoName}>{item.fullName}</Text>
                  <Text style={styles.repoBranch}>{item.defaultBranch}</Text>
                </TouchableOpacity>
              )}
            />
          )}
        </View>
      )}

      {/* Remote Control Actions */}
      {selectedRepo && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Active Repo: {selectedRepo.fullName}</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter remote instruction (e.g. run test, deploy)"
            placeholderTextColor="#6C7086"
            value={command}
            onChangeText={setCommand}
          />
          <TouchableOpacity style={styles.executeButton} onPress={handleExecuteCommand}>
            <Text style={styles.buttonText}>Execute Remote Action</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Output Console Logs */}
      {logs.length > 0 && (
        <View style={[styles.card, { flex: 1 }]}>
          <Text style={styles.cardTitle}>Remote Command Console</Text>
          <ScrollView style={styles.logList}>
            {logs.map((log, index) => (
              <View key={index} style={styles.logItem}>
                <Text style={styles.logTimestamp}>[{log.timestamp}]</Text>
                <Text style={styles.logAction}>Command: {log.action}</Text>
                <Text style={styles.logOutput}>{log.output}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1E1E2E",
    paddingHorizontal: 16,
    paddingTop: 40
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#89B4FA",
    textAlign: "center"
  },
  subTitle: {
    fontSize: 13,
    color: "#A6ADC8",
    textAlign: "center",
    marginBottom: 16
  },
  card: {
    backgroundColor: "#181825",
    borderRadius: 8,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#313244"
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#CDD6F4",
    marginBottom: 8
  },
  input: {
    backgroundColor: "#313244",
    color: "#CDD6F4",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    marginBottom: 10
  },
  button: {
    backgroundColor: "#89B4FA",
    borderRadius: 6,
    paddingVertical: 10,
    alignItems: "center"
  },
  executeButton: {
    backgroundColor: "#A6E3A1",
    borderRadius: 6,
    paddingVertical: 10,
    alignItems: "center"
  },
  buttonText: {
    color: "#11111B",
    fontWeight: "bold",
    fontSize: 14
  },
  emptyText: {
    color: "#A6ADC8",
    fontSize: 13,
    fontStyle: "italic"
  },
  repoItem: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 6,
    backgroundColor: "#313244",
    marginBottom: 6,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  repoItemSelected: {
    backgroundColor: "#45475A",
    borderWidth: 1,
    borderColor: "#89B4FA"
  },
  repoName: {
    color: "#CDD6F4",
    fontWeight: "500",
    fontSize: 13
  },
  repoBranch: {
    color: "#A6ADC8",
    fontSize: 11
  },
  logList: {
    marginTop: 6
  },
  logItem: {
    backgroundColor: "#11111B",
    borderRadius: 6,
    padding: 8,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#89B4FA"
  },
  logTimestamp: {
    color: "#6C7086",
    fontSize: 10
  },
  logAction: {
    color: "#FAB387",
    fontWeight: "bold",
    fontSize: 12,
    marginVertical: 2
  },
  logOutput: {
    color: "#A6E3A1",
    fontSize: 12,
    fontFamily: "monospace"
  }
});
