"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = require("vscode");
const sdk_1 = require("@antigravity/sdk");
function activate(context) {
    console.log("Anti Gravity extension active");
    const getSdk = () => {
        const config = vscode.workspace.getConfiguration("antigravity");
        const githubToken = config.get("githubToken") || "";
        const apiKey = config.get("geminiApiKey") || "";
        return new sdk_1.AntiGravitySDK({ githubToken, apiKey });
    };
    const startSessionDisposable = vscode.commands.registerCommand("antigravity.startRemoteSession", async () => {
        const config = vscode.workspace.getConfiguration("antigravity");
        let token = config.get("githubToken");
        if (!token) {
            token = await vscode.window.showInputBox({
                prompt: "Enter your GitHub Personal Access Token",
                password: true
            });
            if (token) {
                await config.update("githubToken", token, vscode.ConfigurationTarget.Global);
            }
            else {
                vscode.window.showErrorMessage("GitHub token is required to start a remote session.");
                return;
            }
        }
        vscode.window.showInformationMessage("Anti Gravity: Remote Control session initialized.");
    });
    const listReposDisposable = vscode.commands.registerCommand("antigravity.listRepositories", async () => {
        const sdk = getSdk();
        try {
            vscode.window.showInformationMessage("Fetching repositories...");
            const repos = await sdk.listUserRepositories();
            const selected = await vscode.window.showQuickPick(repos.map((r) => r.fullName), { placeHolder: "Select a repository to remote control" });
            if (selected) {
                vscode.window.showInformationMessage(`Selected repository: ${selected}`);
            }
        }
        catch (err) {
            vscode.window.showErrorMessage(`Failed to list repositories: ${err.message}`);
        }
    });
    const executeCommandDisposable = vscode.commands.registerCommand("antigravity.executeCommand", async () => {
        const repo = await vscode.window.showInputBox({
            prompt: "Enter repository name (e.g. owner/repository)",
            placeHolder: "owner/repository"
        });
        if (!repo) {
            return;
        }
        const promptCommand = await vscode.window.showInputBox({
            prompt: "Enter remote command or instruction for Anti Gravity SDK",
            placeHolder: "e.g. run test / run build / check pull requests"
        });
        if (!promptCommand) {
            return;
        }
        const sdk = getSdk();
        try {
            vscode.window.showInformationMessage(`Dispatching remote command to ${repo}...`);
            const result = await sdk.executeRemoteCommand({
                repo,
                command: promptCommand
            });
            if (result.success) {
                vscode.window.showInformationMessage(`Remote Output: ${result.output}`);
            }
            else {
                vscode.window.showErrorMessage(`Remote Execution Failed`);
            }
        }
        catch (err) {
            vscode.window.showErrorMessage(`Execution Error: ${err.message}`);
        }
    });
    context.subscriptions.push(startSessionDisposable, listReposDisposable, executeCommandDisposable);
}
function deactivate() { }
//# sourceMappingURL=extension.js.map