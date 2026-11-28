export const PRONOUNS_MAX_LENGTH = 32;

export function normalizePronouns(raw: string): string | null {
	const trimmed = raw.trim();
	if (!trimmed || trimmed.length > PRONOUNS_MAX_LENGTH) return null;
	return trimmed;
}
