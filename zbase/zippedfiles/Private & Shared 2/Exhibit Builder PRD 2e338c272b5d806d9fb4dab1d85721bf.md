# Exhibit Builder PRD

**Last Updated:** January 8, 2026

# Problem Alignment

## The Problem

### Exhibit packets are essential, time-consuming, and hard to finalize

Demand packages rely on a clear, well-assembled exhibit packet: police reports, medical records, bills, photos, wage loss documentation, correspondence, and other supporting materials. Building that packet is still a manual, judgment-heavy workflow. Teams spend hours assembling, labeling, ordering, and polishing exhibits, then redoing work when new documents arrive or priorities change.

The result is slow turnaround, high effort, and a finishing process that is harder than it should be.

### User problem: Assembling and polishing exhibits is tedious and error-prone

Users need an exhibit packet that is:

- **Organized:** grouped and ordered in a way that supports the demand story and is easy to review
- **Consistent:** standardized exhibit labels, naming, numbering, and formatting
- **Defensible:** clear traceability from each exhibit back to source documents and pages
- **Fast to update:** easy to revise when documents change without rebuilding the packet

Today, those outcomes require repetitive work across messy inputs and involve constant rework: renaming, reordering, removing pages, rebuilding indexes, and re-exporting:

- Selecting relevant pages from large medical record files (often 100+ pages per file)
- Organizing documents into logical sections (by provider, date, type)
- Creating cover pages with tables of contents
- Adding Bates stamps for legal referencing
- Exporting finalized packages multiple times, with varying documents included/excluded, for different recipients

### Strategic context: AI-first demand is not viable without editable exhibits

1. **Shift from service delivery to software delivery**
    
    High-quality exhibit packets are currently produced through human labor. That approach does not scale with our margin goals. As we move toward AI-first outputs, we must deliver exhibit packets at comparable quality with dramatically lower marginal cost.
    
2. **Demand letters alone are not the product**
    
    Even if demand letters are generated instantly, users do not realize meaningful time savings unless exhibits are also generated. An “instant demand” offering is incomplete without a usable exhibit packet.
    
3. **AI outputs require user recourse**
    
    System-generated packets will not be perfect. Users will tolerate minor errors only if they can quickly correct them. Without an editor that makes changes easy and fast, an AI-generated exhibit packet becomes unshippable, and the broader AI demand workflow becomes unpalatable.
    

## High-level Approach

We will simplify exhibit building by:

- **Providing a strong starting point:** a system-generated draft packet using best judgment, with optional user-configurable templating.
- **Making edits effortless:** an exhibit editor that lets users finalize quickly - reorder, rename, include/exclude pages, and regenerate outputs all within the tool, and maintain clear links from packet content to source documents so review and correction are fast.

### 1) Exhibit Packet Editor

A primary editing experience that lets users assemble a packet manually when needed. Users can:

- create and manage **sections**
- add, remove, and reorder **documents within sections**
- rename and label exhibits for consistency
- review and adjust content at the document/page level
- export a clean, insurer-ready packet

This supports full control for edge cases and firm-specific preferences.

### 2) Express Packaging

A template system that applies default rules to quickly scaffold an exhibit packet. It uses preconfigured rules (e.g., “police report first,” then medical records in chronological order, then bills, photos, wage loss, etc.) to generate a structured draft package using all available documents in the case.

The output is not final - it is a **starting point** that is automatically placed into the editor, where users can:

- review
- tweak ordering and grouping
- include/exclude items
- adjust labels and formatting
- finalize and export quickly

Together, these components deliver the core value: **users can start from a strong default or build from scratch, and in both cases finalize fast with clear recourse for corrections.**

## Goals & Success

Users start from a sensible default and can confidently finalize the exhibit packet in a short review session, rather than assembling it from scratch.

| Metric | Target |
| --- | --- |
| Export rate | 100% of packages are exported within 7d of creation |
| Time to export | 95% of exported packages are completed in less than 60min each of editing time |

# Solution Alignment

## Key Features

| Feature | User Need |
| --- | --- |
| **Package Management** | Users must be able to create, edit, duplicate, and delete exhibit packages per case |
| **Section Management** | Users must be able to group documents into named sections and reorder them |
| **Section Cover Pages** | Users must be able to include/configure auto-generated cover pages for each section |
| **Document/Page Selection** | Users must be able to select specific page ranges, filter by metadata, and add pages to sections |
| **Document Preview** | Users must be able to preview source documents and see which pages are selected |
| **Images** | Users must be able to add standalone image files into any section |
| **Cover Page** | Users must be able to include/configure an auto-generated cover page for the entire package with table of contents |
| **Export** | Users must be able to export a combined PDF |
| **Bates Stamping** | Users should be able to apply configurable Bates numbers to exported packages |
| **Template System** | Users should be able to save, load, and apply templates to quickly build packages with predefined rules |
| **Drafted Document Associations** | Users must be able to optionally associate an exhibit package with one or more drafted documents |

### Out of Scope

- Document redaction (handled by separate feature)
- Package versioning

## Key Principles

### Virtual Assembly

Exhibit packages are virtual assemblies—they reference source files but do not create intermediate extracted pages. Only the final export materializes as a new file.

**Rationale:**
- Prevents file clutter in case files
- Avoids duplication that confuses AI features
- Prevents sync pollution to external systems

### One Entry Per File Per Section

Each source file can appear only once within a given section. Multiple page ranges from the same file are combined into a single entry (e.g., pages 1-5, 12-18, 45-50).

**Rationale:**
- Simplifies the data model
- Prevents confusion from duplicate entries
- Makes reordering intuitive

### Page-Level Metadata

Metadata (provider, facility, date of service) lives at the page level, not the file level. A single 200-page file may contain records from multiple providers across multiple dates.

**Implications:**
- Filtering returns page ranges, not whole files
- Non-contiguous ranges from same file are supported
- Display should indicate which pages match filters

## Functional Requirements and Design Considerations

Prototype: `Exhibit Builder` in `claude-prototype-viewer`

Prototype walkthrough: [https://www.loom.com/share/b684876cd9be4ac09e5cfadda44d7cc8](https://www.loom.com/share/b684876cd9be4ac09e5cfadda44d7cc8)

### Package Management

A package is a named, editable document set attached to a case that defines a virtual assembly of sections and selected page ranges. Packages are persisted objects that can be created, duplicated, and exported.

### Core behaviors

- **Create**: User creates a new package with a required name. Default state is an empty package with no sections.
- **Edit**: User can update package name and optional description. Name is shown in the editor header and on the cover page (if enabled).
- **Duplicate**: User can duplicate an existing package, creating a new package that copies:
    - all sections, ordering, and selected page ranges
    - cover page settings and Bates settings
    - template/application provenance metadata if stored
        
        Duplicated package should not overwrite the original.
        
- **Delete**: User can delete a package with confirmation. Delete removes the package definition; it does not delete source documents.
- **Last modified**: Package displays a last-modified timestamp and updates on any change that affects package content or configuration (sections, selections, titles, export settings).

### Key UX states

- Empty state: “No sections yet. Add a section or add pages into a new section.”
- Delete confirmation: clearly name the package being deleted.
- Duplicate naming: default new name like “{Original Name} (Copy)” with edit inline.

| ID | Requirement |
| --- | --- |
| PKG-1 | User can create a new package with a name |
| PKG-2 | User can edit package name and description |
| PKG-3 | User can duplicate an existing package |
| PKG-4 | User can delete a package (with confirmation) |
| PKG-5 | User can see when package was last modified |

### Section Management

A section is an ordered grouping inside a package. It has a title and contains one or more document entries (each entry references a source file with one or more selected page ranges).

### Core behaviors

- **Add**: User can add a new section with a required name. Section is appended to the end by default.
- **Rename**: User can rename a section. Section title is the single source of truth for TOC entries and optional section cover pages.
- **Delete**: User can delete a section with confirmation. Deleting a section removes its entries from the package only (does not affect source files).
- **Reorder**: User can reorder sections via drag-drop. Order affects:
    - exported PDF section order
    - TOC order
- **Expand/collapse**: Sections can be expanded or collapsed to show/hide their contents in the editor without changing export behavior.
- **Inline creation**: When adding pages from preview, user can create a new section inline and add pages to it in a single flow.

### Constraints

- A section contains at most **one entry per source file**; multiple ranges from the same file merge into that entry.

### Key UX states

- Collapsed section shows summary (document count, selected page count).
- Delete section confirmation indicates impact (e.g., “This removes 3 documents / 48 pages from the package.”)

| ID | Requirement |
| --- | --- |
| SEC-1 | User can add a new section with a name |
| SEC-2 | User can rename a section |
| SEC-3 | User can delete a section (with confirmation) |
| SEC-4 | User can reorder sections within a package |
| SEC-5 | User can expand/collapse sections to show/hide contents |
| SEC-6 | User can create a new section while adding pages (inline creation) |

### Section cover pages

The system can generate an optional **cover page at the start of each section**. The cover page is generated at export time and uses the **section title** as the display text. There is no exhibit numbering system; any “Exhibit 1/2/3” labeling is handled by how the user names sections.

### Naming

Exact section titles are shown on section cover pages. If the user wants exhibit labeling, they name sections accordingly:

- `Exhibit 1 - Police Report`
- `Exhibit 2 - Photos`
- `Exhibit 3 - Medical Records`

If they don’t, titles can be plain:

- `Police Report`
- `Photos`
- `Medical Records`

### Default cover page content

Single-page, minimal layout:

- Large centered text: **section title**
- Any standard header/footer

### Configuration

Package-level configuration:

- Enable/disable section cover pages

### Export interactions

- Cover pages appear immediately before the first selected pages in that section
- If Bates is enabled, section cover pages also receive Bates stamps and are included in total page count

| ID | Requirement |
| --- | --- |
| SCOV-1 | User can enable/disable section cover pages at the package level |
| SCOV-2 | When enabled, system generates one cover page per section at export time |
| SCOV-3 | Cover page displays the section title prominently |
| SCOV-4 | User can override cover-page inclusion per section (inherit by default) |
| SCOV-5 | TOC entries use the section title and reflect exported page numbers |

### Document/Page Selection

Users build a package by selecting pages from source files and adding them to sections. Selection is page-range based (not whole-file only) and supports filtering and bulk actions.

### Source browsing and discovery

- **Browse**: Users can browse all available source files for the case.
- **Search**: Users can search by source filename.
- **Filter by metadata**: Users can filter at the page level using provider, facility, date of service, and document type.
    - Filters must operate on **pages**, not files.
    - The UI should indicate that a file may match partially due to mixed content.
- **Multi-value filters**:
    - OR logic within a filter type (e.g., Provider = A or B)
    - AND logic across filter types (Provider = A/B AND Facility = X)

### Page selection behaviors

- **Preview**: User can open any source document into preview to select pages.
- **Match highlighting**: Pages matching active filters are visually indicated; non-matching pages remain visible.
- **Select**:
    - single pages
    - contiguous ranges (shift-click / click-drag)
    - manual range entry for power users (e.g., `1-5, 10, 15-20`)
    - select all matching pages under the active filter
- **Deselect**:
    - clear selection for current preview context
    - clear selected pages (with caution if in edit mode)
- **Add to section**:
    - add selected pages to an existing section
    - add to a new section created inline
    - bulk-add all pages matching current filter to a section (equivalent to “select all matching” then add)

### “Already in package” and duplicates across sections

- Users can see when pages are already included anywhere in the package.
- If the same page exists in multiple sections, the user should see a clear warning state.
- Behavior is warning-only (allowed) unless you later choose to prevent duplicates.

### Document entries and ordering

- **Reorder within section**: user can reorder document entries in a section.
- **Cross-section move**: user can drag a document entry between sections with confirmation.
- **One entry per file per section**: when adding pages from a file already present in a section, ranges merge into the existing entry rather than creating another entry.

| ID | Requirement |
| --- | --- |
| SEL-1 | User can browse available source files |
| SEL-2 | User can search source files by name |
| SEL-3 | User can filter source files/pages by metadata (provider, facility, date, type) |
| SEL-4 | User can apply multiple filter values within a type (OR logic) |
| SEL-5 | User can apply filters across types (AND logic) |
| SEL-6 | User can preview any source document |
| SEL-7 | User can see which pages match active filters |
| SEL-8 | User can navigate quickly between non-contiguous matching pages |
| SEL-9 | User can select individual pages |
| SEL-10 | User can select a range of pages (click-drag or shift-click) |
| SEL-11 | User can select all pages matching current filter |
| SEL-12 | User can deselect all pages |
| SEL-13 | User can enter page ranges manually (e.g., “1-5, 10, 15-20”) for power users |
| SEL-14 | User can add selected pages to an existing section |
| SEL-15 | User can add selected pages to a new section (created inline) |
| SEL-16 | User can bulk-add all pages matching current filter to a section |
| SEL-17 | User can see which pages are already in the package (any section) |
| SEL-18 | User can be warned when a page exists in multiple sections |
| SEL-19 | User can reorder documents within a section |
| SEL-20 | User can drag documents between sections (with confirmation warning) |

### Document Preview

Preview is the primary selection and edit surface. It supports page thumbnails, large-page view, navigation, filter visibility, and package state indicators.

### Core behaviors

- **Thumbnails + large preview**: user can scroll thumbnails and view a larger rendition of the selected page.
- **Navigation**: user can move page-to-page via thumbnails, arrows, page number input, or scroll.
- **Selection state**: selected pages are visually distinct; ranges should be clear.
- **Filter match state**: pages matching active filters are indicated distinctly from selection.
- **Already in package**: preview indicates pages already in the package and shows counts by section or total.
- **In multiple sections warning**: pages present in more than one section show a warning indicator and count.
- **Filter carryover**: filters applied in the browser carry into preview automatically.
- **Adjust filters in preview**: user can refine filters without leaving preview.
- **Dynamic footer counts**: footer shows real-time counts such as:
    - selected pages in this operation
    - pages already in package (total and/or per section)
    - pages in other sections (when relevant)

### Non-contiguous match navigation

- When filters produce non-contiguous matches, user can jump between match ranges and the thumbnail grid scrolls to follow.

### Previewer modes

Preview behaves differently depending on where it was launched from, to reduce accidental edits and make intent clear.

- **Add mode** (opened from file browser):
    - starts with no selection in the context of the target section
    - user selects pages and adds to a section
    - on successful add, preview closes automatically
- **Edit mode** (opened from a section entry):
    - starts with the current selection for that section entry preloaded
    - user modifies the selected ranges
    - user must explicitly save or cancel

| ID | Requirement |
| --- | --- |
| PRV-1 | User can view page thumbnails |
| PRV-2 | User can view a larger preview of any page |
| PRV-3 | User can navigate between pages |
| PRV-4 | User can see page selection state clearly |
| PRV-5 | User can see filter match state clearly |
| PRV-6 | User can see “already in package” state clearly (with page count) |
| PRV-7 | User can see “in multiple sections” warning state clearly (with page count) |
| PRV-8 | Filters from file browser carry into preview automatically |
| PRV-9 | User can adjust filters within preview |
| PRV-10 | Footer shows dynamic count of pages in package/other sections |
| PRV-11 | User can navigate between non-contiguous filter matches with range controls |
| PRV-12 | Thumbnail grid scrolls to follow range navigation |
| PRV-13 | When opening from file browser: start with no selection, user adds pages to sections |
| PRV-14 | When opening from section: start with current selection, user edits and saves |
| PRV-15 | User is warned if closing with unsaved changes |

### Images

The exhibit builder must support adding standalone image files into any section alongside document entries. Images behave like single atomic items rather than paginated documents.

### Core behaviors

- Images can be added to any section, reordered within a section, moved across sections, and removed from a section through ways consistent with document addition/reordering/moving/removal behavior.
- Images appear as their own entry type with an image icon/thumbnail.
- Images do not display page counts or page-range UI.
    - No `1/1`, no selected range chips, no “pages selected” count.
- Total “page count” rollups should count each image as one page.
- Clicking an image entry opens an image preview modal.
- The modal displays the image at a readable size with basic controls:
    - zoom in/out
    - fit-to-screen
    - optional: rotate (nice-to-have)
- Images have no provider, facility, date of service, document type metadata.
- When any metadata filters are active, images are always excluded from filtered results.
- During export, images are included in the output PDF in the same position they appear in the section ordering.
- Each image is rendered as a full page (or scaled-to-fit page) in the exported PDF.
- If Bates stamping is enabled, images receive Bates stamps like any other exported page.
- “One entry per file per section” still applies for images (same image file should not appear twice in the same section as separate entries).

### Functional requirements

| ID | Requirement |
| --- | --- |
| IMG-1 | User can add image files to any section. |
| IMG-2 | Images appear as atomic entries and do not display page counts or page-range controls. |
| IMG-3 | User can add/reorder/move/remove images to/from sections via interactions consistent with those for document files. |
| IMG-4 | Clicking an image entry opens an image preview modal. |
| IMG-5 | Images have no metadata and are excluded from results whenever any metadata filters are active. |
| IMG-6 | Export renders each image as a page in the combined PDF, respecting section and item ordering. |
| IMG-7 | If Bates stamping is enabled, images receive Bates stamps like any other exported page. |

### Cover Page

The package cover page is an optional, auto-generated first page for the exported PDF. It includes package metadata and a table of contents.

### Core behaviors

- User can enable/disable cover page inclusion.
- User can preview cover page content in-app.
- Cover page includes:
    - package title
    - case information (as available from case metadata)
    - table of contents listing section titles
- TOC hyperlinking is configurable (on/off).
- Prepared date inclusion is configurable (on/off).
- Total page count inclusion is configurable (on/off).
- Firm logo inclusion is configurable (on/off).
- If Bates is enabled, TOC page numbers reflect Bates numbering.

### Notes

- TOC entries use section titles exactly.
- Total page count reflects final exported page count including cover pages and any other generated pages.

| ID | Requirement |
| --- | --- |
| COV-1 | User can enable/disable cover page inclusion |
| COV-2 | User can preview cover page content |
| COV-3 | Cover page includes package title |
| COV-4 | Cover page includes case information |
| COV-5 | Cover page includes table of contents with section names |
| COV-6 | User can configure whether TOC entries are hyperlinked |
| COV-7 | User can configure whether to include prepared date |
| COV-8 | User can configure whether to include total page count |
| COV-9 | TOC page numbers reflect Bates numbers if Bates is enabled |

### Export

Export materializes the virtual assembly into a single combined PDF with consistent ordering and optional generated pages.

### Core behaviors

- User can export a package as a combined PDF.
- Export preserves:
    - section ordering
    - document ordering within sections
- Export includes package cover page if enabled.
- Export respects:
    - selected page ranges for each entry
    - any generated pages (package cover page, optional section cover pages if enabled)

### Failure and validation expectations

- If a referenced source file is missing or inaccessible, export should be blocked with a clear error pointing to the broken entry.
- Export should be deterministic: repeated exports without changes produce the same output.

| ID | Requirement |
| --- | --- |
| EXP-1 | User can export package as combined PDF |
| EXP-2 | Export includes cover page if enabled |
| EXP-4 | Export preserves section ordering |
| EXP-5 | Export preserves document ordering within sections |

### Bates Stamping

Bates stamping applies a sequential identifier to every page in the exported PDF. It is configured at the package level and is independent of section titles and TOC structure. Bates stamps are rendered at export time.

### Core behaviors

- **Enable/disable**: User can toggle Bates stamping on/off per package.
- **Prefix**: User can set an optional prefix (e.g., `SMITH-`). Prefix is prepended to every stamped number.
- **Position**: User can choose stamp placement using vertical and horizontal positions:
    - top or bottom
    - left, center, or right
- **Preview**: User can preview how stamps will appear before export (position + formatting), including a few representative pages.

### Numbering rules

- Sequence increments by 1 per exported page, including generated pages such as:
    - package cover page (if enabled)
    - section cover pages (if enabled)
- The stamped value for a page is deterministic based on export ordering.
- If the user changes package content/order and re-exports, the stamped values may change.

### Key UX states

- When enabling Bates, show the effective format example (prefix + padded number).
- Preview should reflect current configuration and include both generated pages and source pages.

| ID | Requirement |
| --- | --- |
| BAT-1 | User can enable/disable Bates stamping |
| BAT-2 | User can configure prefix (e.g., “SMITH-”) |
| BAT-3 | User can configure stamp position (top/bottom, left/center/right) |
| BAT-4 | User can preview Bates stamps before export |

### Template System

Templates are reusable rulesets that scaffold a draft exhibit package. A template can create sections, select page ranges based on metadata rules, name sections using placeholders, and apply package-level configuration such as cover page and Bates settings. Users can apply templates to quickly generate a draft package and then finalize in the editor.

Templates operate on the principle that packages are virtual assemblies: templates select and reference pages from source files; they do not create new intermediate documents.

### Template lifecycle

- **Create/save**: User can create and save global templates available across cases.
- **Load/apply**: User can apply a saved template to a specific package.
- **Delete**: User can delete a saved template.

### Rule types

Templates support two classes of rules:

1. **Single-section rules**
- Create one section with a defined name.
- Select pages matching a filter (provider/facility/date/type) and add them into that section.
1. **Multi-section rules with iteration**
- Create many sections by iterating over values from a chosen field:
    - provider, facility, or document type
- Optional “iterate over combinations” for multiple fields when needed (e.g., facility x document type).
- For each generated section, select pages matching that field value (and any additional filters), then add those pages into that section.

### Iteration controls

- User can sub-select which values participate in iteration (e.g., only certain facilities or only “Medical Records” + “Bills” document types).
- User can configure how the resulting sections are sorted (e.g., by provider name, facility name, or date; ascending/descending).

### Section naming

- Templates support naming patterns with placeholders, e.g.:
    - `{facility} - {documentType}`
    - `{provider} Records`
- Placeholders resolve from the iterated value(s) and/or rule context.

### Dynamic variables

Templates support dynamic date variables such as `date_of_incident`. These can be used in filters or naming logic (e.g., include records after DOI, or label “Post-DOI Treatment”).

If a required variable is missing, the system must prompt for it during template run (or fail gracefully with a clear error).

### Staging preview

Before applying, the user can preview what will be created:

- list of sections that will be created
- estimated document/page counts per section
- any empty results or rules that matched nothing
- key configuration that will be applied (cover page, Bates)

### Apply behavior: replace vs append

When applying a template, user chooses:

- **Replace**: clear existing sections and rebuild from template output
- **Append**: add generated sections/pages onto the existing package
    
    Replace/append behavior should be explicit and shown during staging.
    

### Rule reordering

Users can reorder rules via drag-drop. Rule order determines section creation order and conflict resolution when multiple rules match the same pages.

### Run without saving

Users can run a template one time without saving it to the global template library.

### Selection + merge constraints

Template application must honor “one entry per file per section”:

- if the template adds additional pages from a file already present in a section, ranges merge into the existing entry
- duplicates across sections are allowed but should preserve warning states

### Key UX expectations

- Template application should be treated as a single undoable action in the editor.
- Errors are actionable: if a rule yields no results, show it clearly, but do not block applying unless the template is configured to require it.

| ID | Requirement |
| --- | --- |
| TPL-1 | User can create and save global templates |
| TPL-2 | User can load and apply saved templates to a package |
| TPL-3 | User can delete saved templates |
| TPL-4 | Templates support single section rules (create one section with filter) |
| TPL-5 | Templates support multiple sections rules (iterate over field combinations) |
| TPL-6 | User can iterate by provider, facility, or document type |
| TPL-7 | User can sub-select which values to iterate over (e.g., specific document types) |
| TPL-8 | User can define naming patterns with placeholders (e.g., “{facility} - {documentType}”) |
| TPL-9 | User can configure section sort order (ascending/descending by date or provider) |
| TPL-10 | Templates support dynamic date variables (e.g., date_of_incident) |
| TPL-11 | User can preview staged sections before applying template |
| TPL-12 | User can choose to replace or append when applying template |
| TPL-13 | Templates can include cover page configuration |
| TPL-14 | Templates can include Bates numbering configuration |
| TPL-15 | User can reorder rules within a template via drag-drop |
| TPL-16 | User can run a template without saving it (one-time application) |

### Drafted document associations

Exhibit packages can be optionally associated with **drafted documents** (e.g., drafted demand letters) to support workflows where a document and its exhibit packet travel together. Associations are metadata links only; they do not change package contents.

A package may be associated with **zero or more** drafted documents. Associations are optional, mutable, and can be cleared.

### Core behavior

When manually authoring or editing a package, the user can optionally manage associations to drafted documents.

- User can add one or more drafted documents as associations.
- User can remove an association from the package.
- Associations can be updated later without affecting the package contents.

When creating a package via API, the caller can optionally associate the package to one or more drafted documents.

- Create requests may include zero or more drafted document identifiers to associate.
- Associations are mutable and nullable later:
    - add associations
    - remove associations
    - clear all associations
- If a provided identifier is not a drafted document, the API rejects it with a clear error.

### Lifecycle behavior

- **Document duplicated**: If a drafted document with an associated exhibit package is duplicated, the new drafted document inherits the association(s) to the same existing exhibit package(s). No packages are duplicated as a result of document duplication.
- **Document deleted**: If a drafted document is deleted, its associations to exhibit packages are cleared automatically.
- **Package duplicated**: If an exhibit package is duplicated, the new duplicate starts with **no drafted-document associations** (associations are not copied).

### **Visibility requirements:**

- In the **packages list**, each package shows its associated drafted documents (e.g., count + list on hover/expand).
- In the **drafted document view**, if a document has an associated exhibit package, the association is visible (e.g., “Exhibits: {Package Name}” with navigation).
- If multiple packages can be associated to a document in the future, display all; for now, display the associated package(s) if present.

### Functional requirements

| ID | Requirement |
| --- | --- |
| ASSOC-1 | Exhibit packages can be associated with zero or more drafted documents. |
| ASSOC-2 | Users can add drafted-document associations to a package during manual authoring or later via package settings. |
| ASSOC-3 | Users can remove individual drafted-document associations from a package and can clear all associations. |
| ASSOC-4 | When creating a package via API, callers can optionally provide one or more drafted document identifiers to associate to the package. |
| ASSOC-5 | API clients can add and remove drafted-document associations later, including clearing all associations. |
| ASSOC-6 | Associations are only allowed to drafted documents; attempts to associate to non-drafted documents are rejected with a clear error. |
| ASSOC-7 | The packages list displays each package’s associated drafted document(s). |
| ASSOC-8 | Drafted documents display their associated exhibit package(s) to the user and provide navigation to the package(s). |
| ASSOC-9 | When a drafted document is duplicated, the new drafted document inherits the existing exhibit package association(s); packages are not duplicated. |
| ASSOC-10 | When a drafted document is deleted, its associations to exhibit packages are cleared automatically. |
| ASSOC-11 | When an exhibit package is duplicated, the new package does not inherit any drafted-document associations. |
| ASSOC-12 | Changing associations does not modify package contents, ordering, or export configuration. |

## Examples

- Simple case https://portal.supio.com/timeline/2820471?t=files&page=1&did=2821063

McDivitt Law

Cheryl Brown matter (MVA)

Size: 156 pages

Style: No Bates, colored section and exhibit dividers

- 

## Edge Cases & Error Handling

| Scenario | Expected Behavior |
| --- | --- |
| Source file deleted | Entry shows error state; export blocked until resolved |
| Source file modified | Entry flagged; user prompted to review |
| Large packages (500+ docs) | Performance remains acceptable; consider pagination |
| Empty rule results | Clear indication with suggestion to adjust rules |
| Adding already-included file | Page ranges merged into existing entry |
| Same page in multiple sections | Allowed; user sees clear warning indicator |
| Dragging document to different section | Confirmation modal shown before move |
| Closing preview with selection | Warning prompt with save/discard options |
| Template with dynamic date but no DOI set | User prompted to enter date during staging |
| Template results in empty sections | Sections created if createIfEmpty=true, otherwise skipped |
| Applying template to existing package | Replace mode clears sections; Append mode adds to existing |

## Open Issues and Key Decisions

| Decision | Rationale |
| --- | --- |
| No special permissions | Anyone with case access can edit packages |
| Exhibit labeling via section names | “Exhibit A - Medical Records” achievable without dedicated feature |
| Filter presets deferred | Added complexity; easy to add later |
| Chronology integration deferred | Can add later as event-to-exhibit conversion |
| Concurrent editing uses locking | No real-time collaboration; simpler to implement |
| Multi-value filters use type-ahead | More scalable than tabs/checkboxes for many values |
| Cross-section move requires confirmation | Prevents accidental moves; clear user intent |
| Template rules reorderable via drag-drop | Consistent with section/document reordering UX |
| “Create sections by” instead of “Iterate over” | More user-friendly terminology for non-technical users |
| Document types plural (e.g., “Medical Records”) | More natural language for document categories |
| “Run Without Saving” for templates | Allows quick one-off template use without cluttering saved templates |
| Thumbnail grid auto-scrolls on range navigation | Keeps visual focus in sync with filter navigation controls |

# Delivery

## MVP scope

Gist: Build first draft packages via API, i.e. delegate business logic for defining order and contents of sections to external caller. Focus on editor UX so end user can resolve any remaining issues and configure to preference.

### Package editor

- Package management (create, edit, duplicate, delete, last modified)
- Section management (add, rename, delete, reorder, expand/collapse)
- Document management within sections (reorder, move across sections with confirmation)
- Page-level selection (individual pages, ranges, manual range entry)
- Document preview with add vs edit modes, save/cancel, unsaved changes warning
- Clear indicators for already-in-package pages and pages in multiple sections
- Undo/redo for core editing actions, including “API scaffold” operations

### Export and output configuration

- Cover page with table of contents
- Bates stamping (prefix, start number, padding, position, preview, continuation)

### Exhibit Package API

Enable any caller (internal app, Litify, partners) to build a draft exhibit packet programmatically—equivalent to what multi-section templates would produce—then hand it off to the editor for review/finalize.

Minimum API capabilities:

- Create a package
- Create/reorder sections
- Add documents with page ranges into sections (virtual references to source files)
- Create and add documents to sections using attribute-based rules
- Update cover page and Bates configuration
- Trigger export and retrieve the exported artifact

Design expectation:

- The caller can implement “templates” on their side by constructing the rules payload or a sequence of calls

## Later

1. Advanced header/footer options beyond Bates
2. Cover page branding options (logo and richer configuration)
3. Filter range navigation with auto-scroll between non-contiguous matches
4. Duplicate detection and clearer warnings when the same pages appear in multiple sections
5. UI for creating/editing/saving templates and rule authoring (iteration setup, placeholder naming builders, rule reordering UI)
6. Template staging preview
7. Export manifest (CSV/Excel)
8. Full-text search within documents
9. Additional productivity enhancements (shortcuts, bulk actions, UI speedups)
10. Template authoring UI and template library UI (save/load/apply via UI)
11. PDF bookmarks