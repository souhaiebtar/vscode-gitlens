import { TextEditor, Uri, window } from 'vscode';
import { Commands } from '../constants';
import type { Container } from '../container';
import { Logger } from '../logger';
import { Messages } from '../messages';
import { command } from '../system/command';
import {
	ActiveEditorCommand,
	CommandContext,
	isCommandContextViewNodeHasCommit,
} from './base';

/**
 * Personal port inspired by official Graph "Undo Commit" adornment.
 * Soft-resets HEAD~1 so the last commit is undone but changes stay staged.
 */
@command()
export class SoftUndoCommitCommand extends ActiveEditorCommand {
	constructor(private readonly container: Container) {
		super(Commands.SoftUndoLastCommit);
	}

	protected override preExecute(context: CommandContext) {
		if (isCommandContextViewNodeHasCommit(context)) {
			const commit = context.node.commit;
			// Only allow when this is likely HEAD tip — still confirm
			return this.execute(context.editor, context.node.uri, commit.repoPath, commit.shortSha);
		}
		return this.execute(context.editor, context.uri);
	}

	async execute(_editor?: TextEditor, _uri?: Uri, repoPath?: string, shortSha?: string) {
		try {
			const repo = repoPath
				? this.container.git.getRepository(repoPath)
				: this.container.git.getBestRepository(_editor);
			if (repo == null) {
				void window.showWarningMessage('No Git repository found.');
				return;
			}

			const log = await this.container.git.getLog(repo.path, { limit: 1 });
			const head = log?.commits != null ? [...log.commits.values()][0] : undefined;
			if (head == null) {
				void window.showWarningMessage('There are no commits to undo.');
				return;
			}

			const label = shortSha ?? head.shortSha;
			const confirm = await window.showWarningMessage(
				`Soft undo the last commit ${label}?\n\nThe commit will be removed, but its changes will remain staged (git reset --soft HEAD~1).`,
				{ modal: true },
				'Undo Commit',
				'Cancel',
			);
			if (confirm !== 'Undo Commit') return;

			const ok = await this.container.git.softResetHead(repo.path);
			if (!ok) {
				void window.showErrorMessage('The current Git provider does not support soft undo.');
				return;
			}

			void window.showInformationMessage(`Soft undid commit ${head.shortSha}; changes are still staged.`);
		} catch (ex) {
			Logger.error(ex, 'SoftUndoCommitCommand');
			void Messages.showGenericErrorMessage('Unable to undo commit');
		}
	}
}
