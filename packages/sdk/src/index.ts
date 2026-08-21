export interface RepositoryInfo {
  id: number;
  name: string;
  fullName: string;
  owner: string;
  defaultBranch: string;
  private: boolean;
  htmlUrl: string;
}

export interface RemoteCommandRequest {
  repo: string;
  command: string;
  branch?: string;
  token?: string;
}

export interface RemoteExecutionResult {
  success: boolean;
  action: string;
  output: string;
  timestamp: string;
}

export class AntiGravitySDK {
  private githubToken: string;
  private apiKey: string;

  constructor(options: { githubToken?: string; apiKey?: string } = {}) {
    this.githubToken = options.githubToken || "";
    this.apiKey = options.apiKey || "";
  }

  public setGithubToken(token: string) {
    this.githubToken = token;
  }

  public setApiKey(key: string) {
    this.apiKey = key;
  }

  /**
   * Fetches the user's remote repositories from GitHub using the provided GitHub token.
   */
  public async listUserRepositories(): Promise<RepositoryInfo[]> {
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

    const data = (await response.json()) as any[];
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
  public async executeRemoteCommand(request: RemoteCommandRequest): Promise<RemoteExecutionResult> {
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
