import { StateCreator } from "zustand";
import { CombineState } from ".";
import { FileInfo } from "src/models/FileInfo";

export interface FileChangeBatch {
    upserts: { fileInfo: FileInfo; oldPath?: string }[];
    removes: string[];
}

export interface DashBoardState {
    allFiles: FileInfo[];
    allTags: string[];

    requestGlobalData: () => Promise<void>;
    applyFileChanges: (changes: FileChangeBatch) => void;

    needRefresh: boolean;
    editingFilesPath: string[]; // 改为存储文件路径
    hasEditingFiles: () => boolean;
    addEditingFile: (path: string) => void;
    deleteEditingFile: (path: string) => Promise<void>;
    resetEditingFiles: () => void;
}

export const useDashBoardStore: StateCreator<CombineState, [], [], DashBoardState> = (set, get) => ({

    sortType: 'created',
    allFiles: [],
    allTags: [],

    requestGlobalData: async () => {
        const plugin = get().plugin;
        const allFiles = plugin.fileUtils.getAllFiles();
        const allTags = plugin.fileUtils.getFilesTags(allFiles);
        set({ allFiles, allTags });
    },

    applyFileChanges: ({ upserts, removes }) => {
        if (upserts.length === 0 && removes.length === 0) return;
        const removeSet = new Set(removes);
        const nextFiles = get().allFiles.filter(f => !removeSet.has(f.file.path));
        const indexByPath = new Map<string, number>();
        nextFiles.forEach((f, index) => indexByPath.set(f.file.path, index));
        for (const { fileInfo, oldPath } of upserts) {
            const targetPath = oldPath ?? fileInfo.file.path;
            const index = indexByPath.get(targetPath) ?? indexByPath.get(fileInfo.file.path);
            if (index !== undefined) {
                nextFiles[index] = fileInfo;
                indexByPath.set(fileInfo.file.path, index);
                if (targetPath !== fileInfo.file.path) {
                    indexByPath.delete(targetPath);
                }
            } else {
                indexByPath.set(fileInfo.file.path, nextFiles.length);
                nextFiles.push(fileInfo);
            }
        }
        const allTags = get().plugin.fileUtils.getFilesTags(nextFiles);
        set({ allFiles: nextFiles, allTags });
    },

    needRefresh: false,
    editingFilesPath: [],
    hasEditingFiles: () => get().editingFilesPath.length > 0,
    addEditingFile: (path: string) => set(state => ({ editingFilesPath: [...state.editingFilesPath, path] })),
    deleteEditingFile: async (path: string) => {
        const res = get().editingFilesPath.filter(i => i !== path);
        set({ editingFilesPath: res });
        if (res.length === 0) {
            await get().requestGlobalData();
        }
    },
    resetEditingFiles: () => set({ editingFilesPath: [], needRefresh: false }),
});
