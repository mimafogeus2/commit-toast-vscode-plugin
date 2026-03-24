import * as assert from 'assert';
import { extractToastMessages } from '../toastParser.js';

suite('extractToastMessages', () => {
	test('returns empty array for message with no tags', () => {
		assert.deepStrictEqual(extractToastMessages('fix: some bug'), []);
	});

	test('extracts single tag', () => {
		const msg = 'feat: new thing\n\n<commit-toast>Hello team!</commit-toast>';
		assert.deepStrictEqual(extractToastMessages(msg), ['Hello team!']);
	});

	test('extracts multiple tags', () => {
		const msg = '<commit-toast>First</commit-toast>\n<commit-toast>Second</commit-toast>';
		assert.deepStrictEqual(extractToastMessages(msg), ['First', 'Second']);
	});

	test('trims whitespace inside tags', () => {
		const msg = '<commit-toast>  spaced content  </commit-toast>';
		assert.deepStrictEqual(extractToastMessages(msg), ['spaced content']);
	});

	test('supports multiline content', () => {
		const msg = '<commit-toast>line one\nline two</commit-toast>';
		assert.deepStrictEqual(extractToastMessages(msg), ['line one\nline two']);
	});

	test('ignores empty tags', () => {
		const msg = '<commit-toast></commit-toast>';
		assert.deepStrictEqual(extractToastMessages(msg), []);
	});

	test('ignores whitespace-only tags', () => {
		const msg = '<commit-toast>   </commit-toast>';
		assert.deepStrictEqual(extractToastMessages(msg), []);
	});

	test('handles tag appearing multiple times in same commit', () => {
		const msg = 'chore: update deps\n\n<commit-toast>Dep A updated</commit-toast>\n<commit-toast>Dep B updated</commit-toast>';
		assert.deepStrictEqual(extractToastMessages(msg), ['Dep A updated', 'Dep B updated']);
	});
});
