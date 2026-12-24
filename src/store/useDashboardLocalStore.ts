import { createStore, StoreApi, useStore } from "zustand";
import { createContext, useContext } from "react";
import { prepareSimpleSearch } from "obsidian";
import { FilterScheme, getDefaultFilterScheme, createEmptyTagFilterScheme, isTempScheme } from "src/models/FilterScheme";
import { ViewScheme } from "src/models/ViewScheme";
import { FileInfo } from "src/models/FileInfo";
import { isOKWithTagFilter } from "src/models/TagFilter";
import { withinDateRange } from "src/models/DateRange";
import BanyanPlugin from "src/BanyanPlugin";
import { useCombineStore } from "./index";
import { getSearchText } from "src/utils/searchCache";

export interface DashboardLocalState {
    curScheme: FilterScheme | ViewScheme;
    curSchemeFiles: FileInfo[];
    randomSeed: string;
    isSearching: boolean;

    setCurScheme: (scheme: FilterScheme | ViewScheme) => void;
    setCurSchemeToTag: (tag: string) => void;
    regenerateRandomSeed: () => void;
    requestData: () => Promise<void>;
    pinFile: (f: FileInfo, isPinned: boolean) => void;
}

function hashString(str: string): number {
    let hash = 5381;
    for (let i = 0; i < str.length; i++) {
        hash = (hash * 33) ^ str.charCodeAt(i);
    }
    return hash >>> 0;
}

function getDebugSearchDelay(): number {
    try {
        const raw = window.localStorage.getItem('banyan_debug_search_delay_ms');
        const value = raw ? Number(raw) : 0;
        return Number.isFinite(value) && value > 0 ? value : 0;
    } catch (e) {
        return 0;
    }
}

export type DashboardLocalStore = StoreApi<DashboardLocalState>;

export const createDashboardLocalStore = (plugin: BanyanPlugin) => {
    let requestSeq = 0;
    let filterCache: { key: string; allFilesRef: FileInfo[]; files: FileInfo[] } | null = null;

    const store = createStore<DashboardLocalState>()((set, get) => ({
        curScheme: getDefaultFilterScheme(plugin.appData.filterSchemes),
        curSchemeFiles: [],
        randomSeed: Math.random().toString(),
        isSearching: false,

        setCurScheme: (scheme: FilterScheme | ViewScheme) => {
            set({ curScheme: scheme, randomSeed: Math.random().toString() });
            get().requestData();
        },

        setCurSchemeToTag: (tag: string) => {
            const fs = createEmptyTagFilterScheme();
            fs.tagFilter.or = [[tag]];
            fs.name = '#' + tag;
            get().setCurScheme(fs);
        },

        regenerateRandomSeed: () => {
            set({ randomSeed: Math.random().toString() });
            get().requestData();
        },

        requestData: async () => {
            const seq = ++requestSeq;
            const globalState = useCombineStore.getState();
            const sortType = globalState.appData.sortType || 'created';
            const randomBrowse = globalState.appData.randomBrowse;
            const allFiles = globalState.allFiles || [];
            const curScheme = get().curScheme;

            let filtered: FileInfo[] = [];

            if (curScheme.type === 'FilterScheme') {
                const keyword = curScheme.keyword.trim();
                const dateBasis = (sortType === 'created' || sortType === 'earliestCreated') ? 'ctime' : 'mtime';
                const filterKey = `${keyword}|${JSON.stringify(curScheme.tagFilter)}|${JSON.stringify(curScheme.dateRange)}|${dateBasis}`;

                if (filterCache && filterCache.key === filterKey && filterCache.allFilesRef === allFiles) {
                    filtered = filterCache.files;
                } else {
                    // 先做内存中的廉价过滤，关键字只处理最终候选集
                    let candidates = allFiles.filter(({ file }) => {
                        const timeToCheck = dateBasis === 'ctime' ? file.stat.ctime : file.stat.mtime;
                        return withinDateRange(timeToCheck, curScheme.dateRange);
                    });
                    candidates = candidates.filter((fileInfo) => isOKWithTagFilter(fileInfo.tags, curScheme.tagFilter));

                    if (keyword.length > 0) {
                        set({ isSearching: true });
                        try {
                            const debugDelay = getDebugSearchDelay();
                            if (debugDelay > 0) {
                                await new Promise(resolve => setTimeout(resolve, debugDelay));
                                if (seq !== requestSeq) return;
                            }
                            const search = prepareSimpleSearch(keyword);
                            const results = await Promise.all(candidates.map(async (fileInfo) => {
                                const text = await getSearchText(fileInfo.file, plugin.fileUtils);
                                if (search(text) || search(fileInfo.file.basename)) {
                                    return fileInfo;
                                }
                                return null;
                            }));
                            if (seq !== requestSeq) return;
                            candidates = results.filter((fileInfo): fileInfo is FileInfo => fileInfo !== null);
                        } catch (e) {
                            console.error('搜索失败', e);
                            if (seq !== requestSeq) return;
                            set({ isSearching: false });
                            return;
                        }
                    }

                    filtered = candidates;
                    filterCache = { key: filterKey, allFilesRef: allFiles, files: filtered };
                }
            } else if (curScheme.type === 'ViewScheme') {
                const fileSet = new Set(curScheme.files);
                filtered = allFiles.filter(fileInfo => fileSet.has(fileInfo.file.path));
            } else {
                filtered = [...allFiles];
            }

            if (seq !== requestSeq) return;

            // 排序只复制结果，不修改过滤缓存
            const sorted = [...filtered];
            if (randomBrowse) {
                const seed = get().randomSeed;
                sorted.sort((a, b) => hashString(a.file.path + seed) - hashString(b.file.path + seed));
            } else {
                sorted.sort((a, b) => {
                    switch (sortType) {
                        case 'created':
                            return b.file.stat.ctime - a.file.stat.ctime;
                        case 'modified':
                            return b.file.stat.mtime - a.file.stat.mtime;
                        case 'earliestCreated':
                            return a.file.stat.ctime - b.file.stat.ctime;
                        case 'earliestModified':
                            return a.file.stat.mtime - b.file.stat.mtime;
                        default:
                            return b.file.stat.ctime - a.file.stat.ctime;
                    }
                });
            }

            set({ curSchemeFiles: sorted, isSearching: false });
        },

        pinFile: (f: FileInfo, isPinned: boolean) => {
            const curScheme = get().curScheme;
            const globalState = useCombineStore.getState();
            const viewSchemes = globalState.viewSchemes;
            const filterSchemes = globalState.filterSchemes;

            const newPinned = [...curScheme.pinned.filter((p: string) => p !== f.file.path)].concat(isPinned ? [f.file.path] : []);
            const newScheme = { ...curScheme, pinned: newPinned };

            set({ curScheme: newScheme });
            get().requestData();

            if (newScheme.type === 'ViewScheme') {
                const newSchemes = viewSchemes.map(scheme => scheme.id === newScheme.id ? newScheme : scheme);
                globalState.updateViewSchemeList(newSchemes);
            } else {
                const newSchemes = filterSchemes.map(scheme => {
                    if (scheme.id === newScheme.id) return newScheme;
                    if (isTempScheme(newScheme)) {
                        return { ...getDefaultFilterScheme(filterSchemes), pinned: newPinned };
                    }
                    return scheme;
                });
                globalState.updateFilterSchemeList(newSchemes);
            }
        }
    }));

    let prevAllFiles = useCombineStore.getState().allFiles;
    let prevSortType = useCombineStore.getState().appData.sortType;
    let prevRandomBrowse = useCombineStore.getState().appData.randomBrowse;
    let prevViewSchemes = useCombineStore.getState().viewSchemes;
    let prevFilterSchemes = useCombineStore.getState().filterSchemes;

    // Subscribe to global store changes to trigger local updates
    useCombineStore.subscribe((state) => {
        const { allFiles, appData, viewSchemes, filterSchemes } = state;
        const sortType = appData.sortType;
        const randomBrowse = appData.randomBrowse;

        if (
            allFiles !== prevAllFiles ||
            sortType !== prevSortType ||
            randomBrowse !== prevRandomBrowse ||
            viewSchemes !== prevViewSchemes ||
            filterSchemes !== prevFilterSchemes
        ) {
            prevAllFiles = allFiles;
            prevSortType = sortType;
            prevRandomBrowse = randomBrowse;
            prevViewSchemes = viewSchemes;
            prevFilterSchemes = filterSchemes;

            const curScheme = store.getState().curScheme;
            let updatedScheme = curScheme;
            if (curScheme.type === 'ViewScheme') {
                const newScheme = viewSchemes.find(s => s.id === curScheme.id);
                if (newScheme) {
                    updatedScheme = newScheme;
                } else {
                    updatedScheme = getDefaultFilterScheme(filterSchemes);
                }
            } else if (curScheme.type === 'FilterScheme') {
                const newScheme = filterSchemes.find(s => s.id === curScheme.id);
                if (newScheme) {
                    updatedScheme = newScheme;
                } else if (!isTempScheme(curScheme)) {
                    updatedScheme = getDefaultFilterScheme(filterSchemes);
                }
            }

            store.setState({ curScheme: updatedScheme });
            store.getState().requestData();
        }
    });

    return store;
};

export const DashboardStoreContext = createContext<DashboardLocalStore | null>(null);

export const useDashboardLocalStore = <T,>(selector: (state: DashboardLocalState) => T): T => {
    const store = useContext(DashboardStoreContext);
    if (!store) {
        throw new Error("useDashboardLocalStore must be used within DashboardStoreContext.Provider");
    }
    return useStore(store, selector);
};
