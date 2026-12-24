# 🚀 Banyan Changelog

### 1.4.8

#### Adapted to Obsidian's New Tabbar Style（Mobile）

The bottom tabbar is now split into two sections: the left side defaults to only Manage tabs and Search, while the right side features a plus button for creating notes, bases, canvases.
So the Create note button in the bottom-right of the panel has been removed.

Previously, Open panel and Create note for Banyan were located in the Ribbon menu on the navigation bar. Since the Ribbon has been removed, it is recommended that you add these two commands under Settings → Interface → Navigation, so that their corresponding buttons appear in the tabbar.

If you need to create a note now, you can also:
Use the Create note button in the sidebar.
Pull down to open the command palette and select the corresponding command.

#### Improvements

- Added a shuffle option to the browsing order button.
- Mobile: Card view titles are now displayed in full instead of being truncated to a single line.
- Improved keyword search performance.

### 1.4.7

Fixes

- Now the `Collapse` button won'bt be obscured by tabbar on mobile. 
- In the card view, when the note text starts with an ordered/unordered/todo list, it no longer overlaps with titles or tags.  
- The title bar now correctly stays pinned to the top.
- The heatmap now defaults to the far right (latest date), and its data loading has been optimized to load one year of data first.

### 1.4.6

Improvements

- (experimental) Now card views can be displayed by rendering text. This implementation may help reduce layout issues and display lag; enabled by default, you can disable it in the settings.
- Now the `Collapse` button will always remain visible within the view when a card view is expanded and its content is too long.

### 1.4.5

Improvements

- setting `Open After Start` now has separate PC and mobile options.
- Now we can create a filter scheme based on the current search conditions.
- The search condition now accord with the current filter scheme, so that we can searche based on the current filter scheme.
- The title for multi-level tags is now clickable for each level of tag.
- Filter condition display area:
  - When a specific day is selected, the filter condition shows only the day's date instead of a date range.
  - Tags are now clickable.
- Now all dates of our notes can be viewed on the heatmap because we implemented a new heatmap component.

### 1.4.4

Added

- Now we can open multiple dashboard tabs. 
- Now the condition of filter scheme or search will be shown above card list.

Fixes

- The add note floating button may be obscured on some devices.
- The card list may not refresh after some note updates.
- Potential layout issues that occurred with certain window sizes.

### 1.4.3

Improvements

- Now we have guidance pop-up and changelog pop-up, which can also be viewed in the settings panel.
- Now we add switches for "Random Review" and "View Scheme" in the setting. If you have been using these features, all remains the same; otherwise, they are disabled by default. These two features may be considered for removal in later version.
- We optimized the refresh logic of the card panel. Now Adding or editing notes will no longer cause a full refresh of the card panel.
- Fixed the extra blank block appeared in the search box on mobile.
- Optimized some styles.

### 1.4.2

Fix: Extra shadow in card note content on mobile.

### 1.4.1

Fix: Extra padding of card note view on mobile.

### 1.4.0

⚠️ **Breaking Change**

**Removed the use of IDs in the frontmatter**; a new one-click "Delete all IDs" feature has been added to the settings.
Please note that "Pinned Records" from older versions will be cleared during this update. Rest assured, this plugin will never delete your notes! If these records are important to you, please take note of them beforehand—for example, by creating an index file of notes you wish to pin—so you can manually re-assign them after the upgrade.

Improvements

- Independent Scrolling: The sidebar and the main content area can now scroll independently.
- Custom Storage: You can now customize the default storage directory for newly created notes.

Fixes

- Date Filtering: Fixed an issue where notes under the date filter did not correctly align with their creation or update times.
- Mode Switching: Fixed an issue where notes in "edit-in-place" mode failed to revert to reading mode when switching between different notes.

### 1.3.5

Improvements

- Sidebar - Add a button to open plugin setting panel. 
- Imroved some descriptions.

### 1.3.4 

Improvements

- Added the banyan_config directory and moved the editor placeholder file here.
- Improved the description of the notes directory in the settings.

Fix

- Fixed the issue where notes added by the clipper plugin had no ID, which previously caused new notes to be improperly managed by this plugin.

### 1.3.3
​​
Improvements​​

- Cardboard - Title Area now remains pinned at the top
- Cardboard - Note Sorting Options - Added "Earliest Created" and "Earliest Updated"
- Create Note - Users can choose whether to display the "Create Note" button in the functional area
- Sidebar - The "Random review," "Filter scehmes," and "View scehmes" sections can now be collapsed/expanded
- Card View - Font size can now be set to normal or a smaller size

​​Fixes​​

- Create Note - Editor Area - Title validation now includes checks for slashes, backslashes, and colons
- Mobile - The floating button at the bottom right no longer rises when the keyboard pops up during typing

### 1.3.2

​​Changes​​

- Removed the "title" property related logic and provided a one-click migration feature to change it to the filename
​​

Optimizations​​

- ​​Card View​​ - Content that is too long will now be collapsed by default and can be expanded. Users can also choose not to collapse it.
​- ​Card View​​ - Backlinks now display filenames instead of the full path names.
​​- Note Editor​​ - Added a title bar, which uses a default timestamp format as the title when no content is present.
​​- Settings​​ - Improved layout and text descriptions.


### 1.3.1

Improvements:​​

- Added a refresh button.
- The "Random Review" buttons can now be configured to show/hide in the sidebar function area.
- Adjusted modal dialog paddings for mobile devices.  

​
​Bug Fixes:​​

- Fixed not refreshed when adding/editing notes.
- Fixed highlight state not reverted after clicking for some buttons on mobile.


### 1.3.0

New Features:

- Support for shuffled browsing: when enabled, notes will be displayed in a random order instead of by time.
- New note titles can now use the same timestamp format as the "Timestamp Note Generator" plugin.

Improvements:

- Tag input box: improved the style of the tag delete button.
- Card view (desktop): right-click context menu is now supported.
- Card view (mobile): added a new "Add Note" button at the bottom right for quick note creation.

Bug Fixes:

- Add Note Editor: the editor area will now be hidden if the placeholder file fails to load.
- Card view (desktop): fixed an issue where the note position would change unexpectedly during in-place editing.
- Card view (mobile): fixed an issue where cards were too narrow and visually unappealing when the content was too short.

### 1.2.13​​

​​Improvements:​​
- ​​Search Bar​​ - The filter button now highlights when searching with additional filter conditions (beyond just keywords).
- ​​Tag Input Box​​ - Increased the size of tag delete buttons for better usability.
- ​​Card View​​ - Added support for displaying backlinks (can be enabled in settings).
- ​​Card View​​ - Introduced in-place editing functionality (available in settings, desktop-only feature).
	- Note: Requires "Show Inline Title" to be enabled for displaying and editing titles in card view.
- ​​Card View​​ - Added new title display option: files can now show their title property as the primary title.


​​Bug Fixes:​​
- ​​Settings​​ - Fixed issue where paths were being forced to lowercase.
	- Note: If your directory paths were incorrectly saved as all lowercase, you'll need to manually reconfigure them.
- Card View - Fixed issue where titles appeared too small on mobile.​​​
- Add Note Editor​​ - Fixed incorrect highlight state of confirmation button.
- ​​Add Note Editor​​ - Resolved unclickable editor area issue.
	- Background: This was reliably reproducible when the system path contained uppercase letters while settings showed lowercase paths. After fixing the lowercase path issue, this problem no longer occurs.
	- Workaround Added: A new "Add Note" button has been added to the sidebar as a fallback option in case users encounter unclickable areas but still need to create notes.