import { TFile } from "obsidian";
import { stripMarkdown } from "./markdownUtils";

interface SearchCacheEntry {
    mtime: number;
    size: number;
    text: string;
}

interface ContentReader {
    readCachedFileContent(file: TFile): Promise<string>;
}

const MAX_ENTRIES = 10000;
const MAX_TOTAL_CHARS = 30000000;

const cache = new Map<string, SearchCacheEntry>();
const pendingReads = new Map<string, { token: number; promise: Promise<string> }>();
let totalChars = 0;
let tokenSeq = 0;

function setCache(path: string, entry: SearchCacheEntry) {
    const existing = cache.get(path);
    if (existing) {
        totalChars -= existing.text.length;
        cache.delete(path);
    }
    cache.set(path, entry);
    totalChars += entry.text.length;
    while (cache.size > MAX_ENTRIES || (totalChars > MAX_TOTAL_CHARS && cache.size > 1)) {
        const oldestKey = cache.keys().next().value as string | undefined;
        if (oldestKey === undefined) break;
        const oldest = cache.get(oldestKey);
        if (oldest) totalChars -= oldest.text.length;
        cache.delete(oldestKey);
    }
}

export async function getSearchText(file: TFile, fileUtils: ContentReader): Promise<string> {
    const cached = cache.get(file.path);
    if (cached && cached.mtime === file.stat.mtime && cached.size === file.stat.size) {
        cache.delete(file.path);
        cache.set(file.path, cached);
        return cached.text;
    }

    const pending = pendingReads.get(file.path);
    if (pending) return pending.promise;

    const token = ++tokenSeq;
    const promise = (async () => {
        try {
            const mtime = file.stat.mtime;
            const size = file.stat.size;
            const raw = await fileUtils.readCachedFileContent(file);
            const text = stripMarkdown(raw).toLowerCase();
            if (file.stat.mtime === mtime && file.stat.size === size) {
                setCache(file.path, { mtime, size, text });
            }
            return text;
        } catch (e) {
            console.error('读取搜索内容失败', file.path, e);
            return '';
        } finally {
            const current = pendingReads.get(file.path);
            if (current && current.token === token) {
                pendingReads.delete(file.path);
            }
        }
    })();
    pendingReads.set(file.path, { token, promise });
    return promise;
}

export function invalidateSearchCache(path: string) {
    const existing = cache.get(path);
    if (existing) {
        totalChars -= existing.text.length;
        cache.delete(path);
    }
    pendingReads.delete(path);
}

export function renameSearchCache(oldPath: string, newPath: string) {
    const existing = cache.get(oldPath);
    if (existing) {
        totalChars -= existing.text.length;
        cache.delete(oldPath);
        setCache(newPath, existing);
    }
    pendingReads.delete(oldPath);
}

export function clearSearchCache() {
    cache.clear();
    pendingReads.clear();
    totalChars = 0;
}
