import { clearSearchCache, getSearchText, invalidateSearchCache, renameSearchCache } from "../src/utils/searchCache";

const createFile = (path: string, mtime = 1, size = 10) => ({ path, stat: { mtime, size } } as any);

describe('searchCache', () => {
    beforeEach(() => {
        clearSearchCache();
    });

    test('缓存清洗并小写后的文本，重复读取不再访问文件', async () => {
        const file = createFile('a.md');
        const reader = { readCachedFileContent: jest.fn().mockResolvedValue('# 标题\n**Hello** World') };

        const first = await getSearchText(file, reader);
        const second = await getSearchText(file, reader);

        expect(first).toBe('标题\nhello world');
        expect(second).toBe(first);
        expect(reader.readCachedFileContent).toHaveBeenCalledTimes(1);
    });

    test('文件 mtime 或 size 变化时重新读取', async () => {
        const reader = { readCachedFileContent: jest.fn().mockResolvedValueOnce('old').mockResolvedValueOnce('new') };

        await getSearchText(createFile('a.md', 1, 10), reader);
        const text = await getSearchText(createFile('a.md', 2, 10), reader);

        expect(text).toBe('new');
        expect(reader.readCachedFileContent).toHaveBeenCalledTimes(2);
    });

    test('失效与重命名会更新缓存', async () => {
        const reader = { readCachedFileContent: jest.fn().mockResolvedValue('content') };

        await getSearchText(createFile('a.md'), reader);
        renameSearchCache('a.md', 'b.md');
        await getSearchText(createFile('b.md'), reader);
        expect(reader.readCachedFileContent).toHaveBeenCalledTimes(1);

        invalidateSearchCache('b.md');
        await getSearchText(createFile('b.md'), reader);
        expect(reader.readCachedFileContent).toHaveBeenCalledTimes(2);
    });

    test('并发读取同一文件只访问一次', async () => {
        const file = createFile('a.md');
        const reader = { readCachedFileContent: jest.fn().mockResolvedValue('content') };

        const [a, b] = await Promise.all([getSearchText(file, reader), getSearchText(file, reader)]);

        expect(a).toBe('content');
        expect(b).toBe('content');
        expect(reader.readCachedFileContent).toHaveBeenCalledTimes(1);
    });
});
