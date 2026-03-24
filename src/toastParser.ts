const TOAST_TAG_RE = /<commit-toast>([\s\S]*?)<\/commit-toast>/g;

export function extractToastMessages(commitMessage: string): string[] {
	const messages: string[] = [];
	let match: RegExpExecArray | null;

	TOAST_TAG_RE.lastIndex = 0;
	while ((match = TOAST_TAG_RE.exec(commitMessage)) !== null) {
		const content = match[1].trim();
		if (content) {
			messages.push(content);
		}
	}

	return messages;
}
