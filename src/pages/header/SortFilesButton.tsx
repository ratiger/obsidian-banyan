import * as React from "react";
import { Menu } from "obsidian";
import { useCombineStore } from "src/store";
import { i18n } from "src/utils/i18n";
import { Icon } from "src/components/Icon";

export const SortFilesButton = () => {
    const sortType = useCombineStore((state) => state.appData.sortType) || 'created';
    const randomBrowse = useCombineStore((state) => state.appData.randomBrowse);
    const updateSortType = useCombineStore((state) => state.updateSortType);
    const updateRandomBrowse = useCombineStore((state) => state.updateRandomBrowse);

    const selectSortType = (type: typeof sortType) => {
        if (randomBrowse) {
            updateRandomBrowse(false);
        }
        updateSortType(type);
    };

    const handleSortMenu = (event: React.MouseEvent) => {
        const sortMenu = new Menu();
        sortMenu.addItem((item) => {
            item.setTitle(i18n.t('recently_created'));
            item.setChecked(!randomBrowse && sortType === 'created');
            item.onClick(() => {
                selectSortType('created');
            });
        });
        sortMenu.addItem((item) => {
            item.setTitle(i18n.t('recently_updated'));
            item.setChecked(!randomBrowse && sortType === 'modified');
            item.onClick(() => {
                selectSortType('modified');
            });
        });
        sortMenu.addItem((item) => {
            item.setTitle(i18n.t('earliest_created'));
            item.setChecked(!randomBrowse && sortType === 'earliestCreated');
            item.onClick(() => {
                selectSortType('earliestCreated');
            });
        });
        sortMenu.addItem((item) => {
            item.setTitle(i18n.t('earliest_updated'));
            item.setChecked(!randomBrowse && sortType === 'earliestModified');
            item.onClick(() => {
                selectSortType('earliestModified');
            });
        });
        sortMenu.addItem((item) => {
            item.setTitle(i18n.t('random_browse'));
            item.setChecked(randomBrowse);
            item.onClick(() => {
                updateRandomBrowse(true);
            });
        });
        sortMenu.showAtMouseEvent(event.nativeEvent);
    };

    return (
        <button
            className="clickable-icon sort-button"
            onClick={handleSortMenu}
        >
            <Icon name={randomBrowse ? 'shuffle' : 'arrow-down-wide-narrow'} />
        </button>
    );
};
