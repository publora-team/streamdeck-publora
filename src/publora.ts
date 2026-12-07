// Calls to the Publora REST API, kept free of Stream Deck imports so they can be tested on their own.

const API = "https://api.publora.com/api/v1";

// Names people type for a network, mapped to the prefix Publora uses in platformId.
const ALIASES: Record<string, string> = { x: "twitter", tweet: "twitter" };

export type PostMode = "draft" | "now";

// These networks reject a post without a picture or video, and the key only sends text.
export const MEDIA_ONLY = ["instagram", "tiktok", "youtube"];

export function wantedNetworks(value: string | undefined): string[] {
	return String(value ?? "")
		.toLowerCase()
		.split(/[\s,]+/)
		.filter(Boolean)
		.map((name) => ALIASES[name] ?? name);
}

export class PubloraError extends Error {}

async function call(path: string, apiKey: string, init: RequestInit = {}): Promise<any> {
	const response = await fetch(`${API}${path}`, {
		...init,
		headers: {
			"x-publora-key": apiKey,
			"x-publora-client": "streamdeck",
			"Content-Type": "application/json",
			...(init.headers ?? {}),
		},
		signal: AbortSignal.timeout(20000),
	});
	const data: any = await response.json().catch(() => ({}));
	if (!response.ok) {
		if (response.status === 401 || response.status === 403) {
			throw new PubloraError("Publora did not accept the API key");
		}
		throw new PubloraError(`Publora error ${response.status}: ${data.error ?? data.message ?? "request failed"}`);
	}
	return data;
}

/** Creates a Publora post from the key's text: a draft, or published right away when mode is "now". */
export async function sendPost(apiKey: string, text: string, networks: string | undefined, mode: PostMode): Promise<string> {
	if (!apiKey.trim()) throw new PubloraError("Add your Publora API key in the key settings");
	const content = text.trim();
	if (!content) throw new PubloraError("The post text is empty");

	const wanted = wantedNetworks(networks);
	const { connections = [] } = await call("/platform-connections", apiKey);
	const platforms: string[] = connections
		.map((connection: { platformId: string }) => connection.platformId)
		.filter((id: string) => wanted.length === 0 || wanted.includes(id.split("-")[0]));
	if (platforms.length === 0) throw new PubloraError("No connected Publora account matches the Networks setting");

	// Publishing text to a media-only network would fail, so "Publish now" leaves those accounts out.
	const targets = mode === "now" ? platforms.filter((id) => !MEDIA_ONLY.includes(id.split("-")[0])) : platforms;
	if (targets.length === 0) {
		throw new PubloraError("Instagram, TikTok and YouTube need media; use draft mode and add it in Publora");
	}

	const body: Record<string, unknown> = { content, platforms: targets };
	if (mode === "now") body.publishNow = true;
	const result = await call("/create-post", apiKey, { method: "POST", body: JSON.stringify(body) });
	return String(result.postGroupId ?? "");
}
