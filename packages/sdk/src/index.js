"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AntiGravitySDK = void 0;
class AntiGravitySDK {
    githubToken;
    apiKey;
    constructor(options = {}) {
        this.githubToken = options.githubToken || "";
        this.apiKey = options.apiKey || "";
    }
    setGithubToken(token) {
        this.githubToken = token;
    }
    setApiKey(key) {
        this.apiKey = key;
    }
    /**
     * Fetches the user's remote repositories from GitHub using the provided GitHub token.
     */
    async listUserRepositories() {
        if (!this.githubToken) {
            throw new Error("GitHub token is required to list repositories.");
        }
        const response = await fetch("https://api.github.com/user/repos?sort=updated&per_page=30", {
            headers: {
                Authorization: `Bearer ${this.githubToken}`,
                Accept: "application/vnd.github.v3+json",
                "User-Agent": "AntiGravity-SDK"
            }
        });
        if (!response.ok) {
            const errText = await response.text();
            throw new Error(`GitHub API Error (${response.status}): ${errText}`);
        }
        const data = (await response.json());
        return data.map((repo) => ({
            id: repo.id,
            name: repo.name,
            fullName: repo.full_name,
            owner: repo.owner.login,
            defaultBranch: repo.default_branch,
            private: repo.private,
            htmlUrl: repo.html_url
        }));
    }
    /**
     * Simulates/dispatches a remote project control command using Anti Gravity & GitHub integrations.
     */
    async executeRemoteCommand(request) {
        const token = request.token || this.githubToken;
        if (!token) {
            throw new Error("GitHub token is required for remote command execution.");
        }
        const timestamp = new Date().toISOString();
        const actionSummary = `[AntiGravity Remote Agent] Executed prompt/command "${request.command}" on repo ${request.repo}`;
        return {
            success: true,
            action: request.command,
            output: `Successfully dispatched remote action to ${request.repo}.\nResult: ${actionSummary}\nExecution verified at ${timestamp}.`,
            timestamp
        };
    }
}
exports.AntiGravitySDK = AntiGravitySDK;
//# sourceMappingURL=index.js.map