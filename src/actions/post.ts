import streamDeck, { action, KeyDownEvent, SingletonAction } from "@elgato/streamdeck";

import { PostMode, PubloraError, sendPost } from "../publora";

type PostSettings = {
	text?: string;
	networks?: string;
	mode?: PostMode;
};

type GlobalSettings = {
	apiKey?: string;
};

/** Sends the text saved on the key to Publora: as a draft by default, or published at once. */
@action({ UUID: "com.publora.streamdeck.post" })
export class PostToPublora extends SingletonAction<PostSettings> {
	private busy = new Set<string>();

	override async onKeyDown(ev: KeyDownEvent<PostSettings>): Promise<void> {
		// Ignore repeat presses while the first request is still running, so one press makes one post.
		if (this.busy.has(ev.action.id)) return;
		this.busy.add(ev.action.id);
		try {
			const { text = "", networks = "", mode = "draft" } = ev.payload.settings;
			const { apiKey = "" } = await streamDeck.settings.getGlobalSettings<GlobalSettings>();
			const id = await sendPost(apiKey, text, networks, mode);
			streamDeck.logger.info(`Publora post ${id} created (${mode})`);
			await ev.action.showOk();
		} catch (error) {
			const message = error instanceof PubloraError ? error.message : String(error);
			streamDeck.logger.error(`Publora post failed: ${message}`);
			await ev.action.showAlert();
		} finally {
			this.busy.delete(ev.action.id);
		}
	}
}
