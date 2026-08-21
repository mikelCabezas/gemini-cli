"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = App;
const react_1 = __importStar(require("react"));
const react_native_1 = require("react-native");
const sdk_1 = require("@antigravity/sdk");
function App() {
    const [token, setToken] = (0, react_1.useState)("");
    const [isSavedToken, setIsSavedToken] = (0, react_1.useState)(false);
    const [repos, setRepos] = (0, react_1.useState)([]);
    const [selectedRepo, setSelectedRepo] = (0, react_1.useState)(null);
    const [command, setCommand] = (0, react_1.useState)("");
    const [loading, setLoading] = (0, react_1.useState)(false);
    const [logs, setLogs] = (0, react_1.useState)([]);
    const handleSaveToken = () => {
        if (!token.trim()) {
            react_native_1.Alert.alert("Error", "Please enter a valid GitHub Token.");
            return;
        }
        setIsSavedToken(true);
        fetchRepositories(token.trim());
    };
    const fetchRepositories = async (ghToken) => {
        setLoading(true);
        try {
            const sdk = new sdk_1.AntiGravitySDK({ githubToken: ghToken });
            const userRepos = await sdk.listUserRepositories();
            setRepos(userRepos);
        }
        catch (err) {
            react_native_1.Alert.alert("Error fetching repos", err.message || "Failed to load GitHub repositories.");
        }
        finally {
            setLoading(false);
        }
    };
    const handleExecuteCommand = async () => {
        if (!selectedRepo) {
            react_native_1.Alert.alert("Notice", "Please select a repository first.");
            return;
        }
        if (!command.trim()) {
            react_native_1.Alert.alert("Notice", "Please enter a command or prompt.");
            return;
        }
        setLoading(true);
        try {
            const sdk = new sdk_1.AntiGravitySDK({ githubToken: token });
            const result = await sdk.executeRemoteCommand({
                repo: selectedRepo.fullName,
                command: command.trim()
            });
            setLogs((prev) => [result, ...prev]);
            setCommand("");
        }
        catch (err) {
            react_native_1.Alert.alert("Execution Error", err.message || "Failed to execute remote command.");
        }
        finally {
            setLoading(false);
        }
    };
    return (<react_native_1.SafeAreaView style={styles.container}>
      <react_native_1.StatusBar barStyle="light-content"/>
      <react_native_1.Text style={styles.headerTitle}>Anti Gravity Remote</react_native_1.Text>
      <react_native_1.Text style={styles.subTitle}>Control your projects remotely via GitHub & Anti Gravity SDK</react_native_1.Text>

      {/* GitHub Token Config */}
      <react_native_1.View style={styles.card}>
        <react_native_1.Text style={styles.cardTitle}>GitHub Integration Token</react_native_1.Text>
        <react_native_1.TextInput style={styles.input} placeholder="ghp_xxxxxxxxxxxxxxxxxxxx" placeholderTextColor="#6C7086" value={token} onChangeText={setToken} secureTextEntry/>
        <react_native_1.TouchableOpacity style={styles.button} onPress={handleSaveToken}>
          <react_native_1.Text style={styles.buttonText}>{isSavedToken ? "Update Token" : "Connect GitHub"}</react_native_1.Text>
        </react_native_1.TouchableOpacity>
      </react_native_1.View>

      {loading && <react_native_1.ActivityIndicator size="large" color="#89B4FA" style={{ marginVertical: 12 }}/>}

      {/* Repository Selection */}
      {isSavedToken && (<react_native_1.View style={[styles.card, { maxHeight: 220 }]}>
          <react_native_1.Text style={styles.cardTitle}>Select Remote Repository</react_native_1.Text>
          {repos.length === 0 && !loading ? (<react_native_1.Text style={styles.emptyText}>No repositories loaded.</react_native_1.Text>) : (<react_native_1.FlatList data={repos} keyExtractor={(item) => item.id.toString()} renderItem={({ item }) => (<react_native_1.TouchableOpacity style={[
                        styles.repoItem,
                        selectedRepo?.id === item.id && styles.repoItemSelected
                    ]} onPress={() => setSelectedRepo(item)}>
                  <react_native_1.Text style={styles.repoName}>{item.fullName}</react_native_1.Text>
                  <react_native_1.Text style={styles.repoBranch}>{item.defaultBranch}</react_native_1.Text>
                </react_native_1.TouchableOpacity>)}/>)}
        </react_native_1.View>)}

      {/* Remote Control Actions */}
      {selectedRepo && (<react_native_1.View style={styles.card}>
          <react_native_1.Text style={styles.cardTitle}>Active Repo: {selectedRepo.fullName}</react_native_1.Text>
          <react_native_1.TextInput style={styles.input} placeholder="Enter remote instruction (e.g. run test, deploy)" placeholderTextColor="#6C7086" value={command} onChangeText={setCommand}/>
          <react_native_1.TouchableOpacity style={styles.executeButton} onPress={handleExecuteCommand}>
            <react_native_1.Text style={styles.buttonText}>Execute Remote Action</react_native_1.Text>
          </react_native_1.TouchableOpacity>
        </react_native_1.View>)}

      {/* Output Console Logs */}
      {logs.length > 0 && (<react_native_1.View style={[styles.card, { flex: 1 }]}>
          <react_native_1.Text style={styles.cardTitle}>Remote Command Console</react_native_1.Text>
          <react_native_1.ScrollView style={styles.logList}>
            {logs.map((log, index) => (<react_native_1.View key={index} style={styles.logItem}>
                <react_native_1.Text style={styles.logTimestamp}>[{log.timestamp}]</react_native_1.Text>
                <react_native_1.Text style={styles.logAction}>Command: {log.action}</react_native_1.Text>
                <react_native_1.Text style={styles.logOutput}>{log.output}</react_native_1.Text>
              </react_native_1.View>))}
          </react_native_1.ScrollView>
        </react_native_1.View>)}
    </react_native_1.SafeAreaView>);
}
const styles = react_native_1.StyleSheet.create({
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
