export const PLACEHOLDER: RegExp;
export function highestDecision(root: string): number;
export function findPlaceholders(root: string, files?: string[] | null): Map<string, Set<string>>;
export function buildMapping(placeholders: Iterable<string>, start: number): Map<string, string>;
export function assign(root: string, opts?: { dry?: boolean }): Map<string, string>;
