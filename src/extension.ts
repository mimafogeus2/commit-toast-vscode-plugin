import * as vscode from 'vscode';
import type { API, GitExtension, Repository } from './git.d.ts';
import { extractToastMessages } from './toastParser.js';

export function activate(context: vscode.ExtensionContext): void {
	const gitExtension = vscode.extensions.getExtension<GitExtension>('vscode.git');
	if (!gitExtension) {
		return;
	}

	const initGit = (gitApi: API) => {
		for (const repo of gitApi.repositories) {
			watchRepository(repo, context);
		}
		context.subscriptions.push(
			gitApi.onDidOpenRepository(repo => watchRepository(repo, context))
		);
	};

	if (gitExtension.isActive) {
		initGit(gitExtension.exports.getAPI(1));
	} else {
		gitExtension.activate().then(() => {
			initGit(gitExtension.exports.getAPI(1));
		});
	}
}

function watchRepository(repo: Repository, context: vscode.ExtensionContext): void {
	let previousHead: string | undefined = repo.state.HEAD?.commit;

	const handleChange = async () => {
		const config = vscode.workspace.getConfiguration('commitToast');
		if (!config.get<boolean>('enabled', true)) {
			return;
		}

		const currentHead = repo.state.HEAD?.commit;
		if (!currentHead || currentHead === previousHead) {
			return;
		}

		const oldHead = previousHead;
		previousHead = currentHead;

		try {
			const newCommits = await getNewCommits(repo, oldHead, currentHead);
			for (const commit of newCommits) {
				const messages = extractToastMessages(commit.message);
				for (const msg of messages) {
					vscode.window.showInformationMessage(msg);
				}
			}
		} catch {
			// Silently ignore git errors (e.g. during rebase in-progress)
		}
	};

	context.subscriptions.push(
		repo.state.onDidChange(handleChange)
	);
}

async function getNewCommits(
	repo: Repository,
	oldHead: string | undefined,
	newHead: string
): Promise<Array<{ message: string }>> {
	if (!oldHead) {
		// No previous HEAD — just show the tip commit
		const commit = await repo.getCommit(newHead);
		return [commit];
	}

	// Get commits reachable from newHead but not from oldHead
	const commits = await repo.log({ range: `${oldHead}..${newHead}`, maxEntries: 50 });
	return commits;
}

export function deactivate(): void {
	// nothing to clean up
}
