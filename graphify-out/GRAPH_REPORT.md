# Graph Report - vyma_frontend  (2026-09-14)

## Corpus Check
- 447 files · ~212,375 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 73 file(s) not represented in the graph (top: .csv 51, .bak 12, (none) 4)

## Summary
- 1999 nodes · 4700 edges · 148 communities (107 shown, 34 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 23 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- News Filters & Views
- Auth & API Routing
- Brand Design & CIP
- Design Tokens Starter
- Auth & API Routing
- News State & Actions
- Design System CLI
- News Management Module
- Navigation & Sidebar
- News Management Module
- News State & Actions
- Staff & Personal Management
- Design Tokens Starter
- UI-UX Pro Max Engine
- Navigation & Sidebar
- Client Tables & Listings
- Staff & Personal Management
- Core Project Dependencies
- Staff & Personal Management
- Design System CLI
- Tailwind & Styling Engine
- UI-UX Pro Max Engine
- Staff & Personal Management
- Staff & Personal Management
- Brand Design & CIP
- UI-UX Pro Max Engine
- Client Tables & Listings
- Staff & Personal Management
- Staff & Personal Management
- Core Project Dependencies
- Tailwind & Styling Engine
- News Management Module
- Design System CLI
- UI-UX Pro Max Engine
- Design System CLI
- Design Tokens Starter
- Client Tables & Listings
- Tsconfig Json Module
- Components Json Module
- Brand Design & CIP
- UI-UX Pro Max Engine
- Staff & Personal Management
- Design Tokens Starter
- Tailwind & Styling Engine
- Staff & Personal Management
- Client Modals & Forms
- Client Tables & Listings
- Skills Services
- Skills Services
- Tailwind & Styling Engine
- Design Tokens Starter
- News Management Module
- UI Primitives & Elements
- Design Tokens Starter
- Design Tokens Starter
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Staff & Personal Management
- Client Actions & API
- Clients & Establishments
- Staff & Personal Management
- Skills Services
- Brand Design & CIP
- Design Tokens Starter
- Design Tokens Starter
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Client Modals & Forms
- UI Primitives & Elements
- UI Primitives & Elements
- News Management Module
- Design Tokens Starter
- Design Tokens Starter
- Tailwind & Styling Engine
- Core Project Dependencies
- News Management Module
- Client Modals & Forms
- UI Primitives & Elements
- Navigation & Sidebar
- Design Tokens Starter
- Design Tokens Starter
- UI-UX Pro Max Engine
- Client Tables & Listings
- Staff & Personal Management
- UI Primitives & Elements
- Design Tokens Starter
- Design Tokens Starter
- UI-UX Pro Max Engine
- UI-UX Pro Max Engine
- Core Project Dependencies
- Design Tokens Starter
- Design Tokens Starter
- Design Tokens Starter
- Design Tokens Starter
- UI-UX Pro Max Engine
- Dashboard Views & Metrics
- Design System CLI
- Design Tokens Starter
- Design Tokens Starter
- Design Tokens Starter
- Design Tokens Starter
- Navigation & Sidebar
- Core Project Dependencies
- Design Tokens Starter
- Design Tokens Starter
- Design Tokens Starter
- Design Tokens Starter
- Design Tokens Starter
- Design Tokens Starter
- Design Tokens Starter
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Postcss Config Mjs Module
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Tailwind & Styling Engine
- Eslint Config Mjs Module
- Extract Swagger Js Module
- UI Primitives & Elements
- Auth & API Routing

## God Nodes (most connected - your core abstractions)
1. `cn()` - 173 edges
2. `lucide-react` - 90 edges
3. `react` - 87 edges
4. `getAuthHeaders()` - 69 edges
5. `Button` - 62 edges
6. `TailwindConfigGenerator` - 58 edges
7. `api` - 53 edges
8. `handleActionError()` - 44 edges
9. `TestTailwindConfigGenerator` - 35 edges
10. `ShadcnInstaller` - 34 edges

## Surprising Connections (you probably didn't know these)
- `TestTokenizer` --uses--> `BM25`  [INFERRED]
  .agents/skills/ui-ux-pro-max/scripts/tests/test_core.py → .agents/skills/design/scripts/cip/core.py
- `TestShadcnInstaller` --uses--> `ShadcnInstaller`  [INFERRED]
  .agents/skills/ui-styling/scripts/tests/test_shadcn_add.py → .agents/skills/ui-styling/scripts/shadcn_add.py
- `TestGeneratedConfigIsValidJs` --uses--> `TailwindConfigGenerator`  [INFERRED]
  .agents/skills/ui-styling/scripts/tests/test_tailwind_config_gen.py → .agents/skills/ui-styling/scripts/tailwind_config_gen.py
- `TestTailwindConfigGenerator` --uses--> `TailwindConfigGenerator`  [INFERRED]
  .agents/skills/ui-styling/scripts/tests/test_tailwind_config_gen.py → .agents/skills/ui-styling/scripts/tailwind_config_gen.py
- `QuickClientSheet()` --calls--> `createClient()`  [EXTRACTED]
  src/app/(admin)/clientes/_components/QuickClientSheet.tsx → src/app/(admin)/clientes/_actions/create-client.ts

## Import Cycles
- None detected.

## Communities (148 total, 34 thin omitted)

### Community 0 - "News Filters & Views"
Cohesion: 0.06
Nodes (56): createNews(), deleteNews(), toggleNewsStatus(), updateNews(), uploadMedia(), CATEGORY_OPTIONS, NewsFiltersBar(), NewsFiltersBarProps (+48 more)

### Community 1 - "Auth & API Routing"
Cohesion: 0.05
Nodes (45): axios, next-auth, react-hook-form, useActivateForm(), useLoginForm(), SelectCompanyForm(), SelectCompanyFormProps, metadata (+37 more)

### Community 2 - "Brand Design & CIP"
Cohesion: 0.06
Nodes (46): BM25, detect_domain(), get_cip_brief(), _load_csv(), Load CSV and return list of dicts, Core search function using BM25, Auto-detect the most relevant domain from query, Main search function with auto-domain detection (+38 more)

### Community 3 - "Design Tokens Starter"
Cohesion: 0.05
Nodes (53): $type, $value, $type, $value, $type, $value, $type, $value (+45 more)

### Community 4 - "Auth & API Routing"
Cohesion: 0.04
Nodes (48): dependencies, axios, class-variance-authority, clsx, date-fns, @hookform/resolvers, @iconify/react, install (+40 more)

### Community 5 - "News State & Actions"
Cohesion: 0.11
Nodes (21): lucide-react, react, metadata, ProfessionalsView(), ServicesView(), ServicesView(), ServiceTable(), StateWrapper() (+13 more)

### Community 6 - "Design System CLI"
Cohesion: 0.08
Nodes (38): format_context(), format_result(), main(), Format a single search result for display, Slide Search CLI - Search slide design databases for strategies, layouts, copy,…, Format contextual recommendations for display., BM25, calculate_pattern_break() (+30 more)

### Community 7 - "News Management Module"
Cohesion: 0.07
Nodes (22): @radix-ui/react-slot, metadata, geistMono, geistSans, metadata, Providers(), HeaderBreadcrumb(), Breadcrumb (+14 more)

### Community 8 - "Navigation & Sidebar"
Cohesion: 0.10
Nodes (31): isSubItemActive(), NavCollapsible(), SubItem, NavMain(), NavProjects(), TeamSwitcher(), DropdownMenuShortcut(), Sidebar (+23 more)

### Community 9 - "News Management Module"
Cohesion: 0.12
Nodes (24): @radix-ui/react-accordion, @radix-ui/react-radio-group, @radix-ui/react-slider, ClientFormProps, ClientFormErrorSummary(), ClientFormErrorSummaryProps, NewsDetailPage(), AccordionContent (+16 more)

### Community 10 - "News State & Actions"
Cohesion: 0.15
Nodes (25): react-toastify, Props, DeleteContractDialog(), Props, DeleteEstablishmentDialog(), Props, DeleteRepresentativeDialog(), Props (+17 more)

### Community 11 - "Staff & Personal Management"
Cohesion: 0.16
Nodes (9): @tanstack/react-query, Props, getProfessionals(), ClientContract, Establishment, Professional, Service, StaffMember (+1 more)

### Community 12 - "Design Tokens Starter"
Cohesion: 0.06
Nodes (34): $type, $value, $type, $value, $type, $value, $type, $value (+26 more)

### Community 13 - "UI-UX Pro Max Engine"
Cohesion: 0.09
Nodes (27): ansi_ljust(), _detect_page_type(), format_ascii_box(), format_markdown(), format_master_md(), format_page_override_md(), generate_design_system(), _generate_intelligent_overrides() (+19 more)

### Community 14 - "Navigation & Sidebar"
Cohesion: 0.14
Nodes (21): @tanstack/react-table, AdminLayout(), useSelectCompany(), CompanySwitcher(), LogoutButton(), SessionGuardian(), NavUser(), DataTable() (+13 more)

### Community 15 - "Client Tables & Listings"
Cohesion: 0.10
Nodes (25): ClientDetailCardProps, ClientTypeBadge(), typeConfig, ContractList(), DeleteClientDialog(), EstablishmentFormProps, EstablishmentList(), EstablishmentMapPreview() (+17 more)

### Community 16 - "Staff & Personal Management"
Cohesion: 0.11
Nodes (24): createRepresentative(), getRepresentativeById(), updateRepresentative(), RepresentativeForm(), RepresentativeFormProps, EditarRepresentantePage(), metadata, PageProps (+16 more)

### Community 17 - "Core Project Dependencies"
Cohesion: 0.07
Nodes (29): name, private, version, clsx, eslint, eslint-config-next, @eslint/eslintrc, @hookform/resolvers (+21 more)

### Community 18 - "Staff & Personal Management"
Cohesion: 0.27
Nodes (16): FilterType, EstablishmentTypeBadge(), TableNotFound(), Avatar, AvatarFallback, AvatarImage, Skeleton(), TableEmptyStateProps (+8 more)

### Community 19 - "Design System CLI"
Cohesion: 0.12
Nodes (25): get_context(), is_allowed_exception(), is_allowed_rgba(), is_inside_block(), load_css_variables(), main(), print_result(), print_summary() (+17 more)

### Community 20 - "Tailwind & Styling Engine"
Cohesion: 0.07
Nodes (15): Test adding custom fonts., Test adding custom breakpoints., Test TailwindConfigGenerator class., Test plugin recommendations., Test generating TypeScript configuration., Test generating JavaScript configuration., Test validating valid configuration., Test validating config with no content paths. (+7 more)

### Community 21 - "UI-UX Pro Max Engine"
Cohesion: 0.10
Nodes (14): DesignSystemGenerator, Generates design system recommendations from aggregated searches., Load reasoning rules from CSV., Execute searches across multiple domains., Find matching reasoning rule for a category., Apply reasoning rules to search results., Select best matching result based on priority keywords., Extract results list from search result dict. (+6 more)

### Community 22 - "Staff & Personal Management"
Cohesion: 0.13
Nodes (25): AllEstablishmentsTable(), ClientDetailCard(), ClientTable(), RepresentativeList(), StaffAssignmentList(), useClients(), useEstablishmentStaff(), useRepresentatives() (+17 more)

### Community 23 - "Staff & Personal Management"
Cohesion: 0.07
Nodes (27): AccessSchedule, AssignStaffDto, BusinessForm, CONDOMINIO, EIRL, SA, SIMPLE, SRL (+19 more)

### Community 24 - "Brand Design & CIP"
Cohesion: 0.10
Nodes (21): BM25, detect_domain(), _load_csv(), Load CSV and return list of dicts, Core search function using BM25, Auto-detect the most relevant domain from query, Main search function with auto-domain detection, Search across all domains and combine results (+13 more)

### Community 25 - "UI-UX Pro Max Engine"
Cohesion: 0.11
Nodes (20): _domain_keywords(), _get_bm25(), _load_csv(), _load_product_keywords(), Load CSV and return list of dicts, with mtime-based caching., Fitted BM25 index for this file+columns, with mtime-based caching., Core search function using BM25. Returns (results, bm25_or_none)., Nearest known vocabulary terms for a query that returned 0 hits, so the caller… (+12 more)

### Community 26 - "Client Tables & Listings"
Cohesion: 0.11
Nodes (22): ContractStatusBadge(), statusConfig, ButtonProps, Calendar(), CalendarDayButton(), Checkbox, Pagination(), PaginationContent (+14 more)

### Community 27 - "Staff & Personal Management"
Cohesion: 0.20
Nodes (15): assignStaff(), createEstablishment(), deleteClient(), deleteContract(), deleteEstablishment(), deleteRepresentative(), unassignStaff(), updateEstablishment() (+7 more)

### Community 28 - "Staff & Personal Management"
Cohesion: 0.16
Nodes (17): deleteStaffDocument(), uploadStaffDocument(), BankSelect(), BankSelectProps, Props, StaffDocumentList(), Props, StaffDocumentUploadModal() (+9 more)

### Community 29 - "Core Project Dependencies"
Cohesion: 0.09
Nodes (22): zod, BankCatalogItem, BankCatalogItemSchema, BankCode, ATLAS, BANCO_DO_BRASIL, BANCOP, BASA (+14 more)

### Community 30 - "Tailwind & Styling Engine"
Cohesion: 0.09
Nodes (12): Add custom font families. Args: fonts: Dict of font_type: [font_names] e.g.,…, Add custom spacing values. Args: spacing: Dict of name: value e.g., {'18':…, Add custom breakpoints. Args: breakpoints: Dict of name: width e.g., {'3xl':…, Add plugin requirements. Args: plugins: List of plugin names e.g.,…, Get plugin recommendations based on configuration. Returns: List of recommended…, Generate Tailwind CSS configuration files., Validate configuration. Returns: Tuple of (valid, message), Add custom colors to theme. Args: colors: Dict of color_name: color_value Value… (+4 more)

### Community 31 - "News Management Module"
Cohesion: 0.15
Nodes (18): @radix-ui/react-label, NewsFormProps, NEWS_CATEGORY_OPTIONS, NEWS_STATUS_OPTIONS, FormControl, FormDescription, FormFieldContext, FormFieldContextValue (+10 more)

### Community 32 - "Design System CLI"
Cohesion: 0.14
Nodes (20): _e(), generate_chart_slide(), generate_cta_slide(), generate_deck(), generate_metrics_slide(), generate_problem_slide(), generate_solution_slide(), generate_testimonial_slide() (+12 more)

### Community 33 - "UI-UX Pro Max Engine"
Cohesion: 0.15
Nodes (11): _filter_anti_patterns_for_mode(), _query_wants_dark(), True when a styles.csv row describes itself as dark-first., True when the query explicitly asks for a dark theme., Resolve the mode the rest of the output has to agree with., Drop "avoid dark mode" advice once dark mode is the resolved answer., _resolve_color_mode(), _style_is_dark_primary() (+3 more)

### Community 34 - "Design System CLI"
Cohesion: 0.16
Nodes (18): generate_css_for_background(), get_background_image(), get_curated_images(), get_overlay_css(), get_pexels_search_url(), load_backgrounds_config(), load_brand_colors(), main() (+10 more)

### Community 35 - "Design Tokens Starter"
Cohesion: 0.11
Nodes (19): $type, $value, background, foreground, muted-foreground, primary, primary-hover, secondary (+11 more)

### Community 36 - "Client Tables & Listings"
Cohesion: 0.21
Nodes (14): createContract(), getContractById(), updateContract(), ContractForm(), ContractFormProps, EditarContratoPage(), metadata, PageProps (+6 more)

### Community 37 - "Tsconfig Json Module"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 38 - "Components Json Module"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 39 - "Brand Design & CIP"
Cohesion: 0.18
Nodes (16): apply_color(), apply_viewbox_size(), extract_svgs(), generate_batch(), generate_icon(), generate_sizes(), load_env(), main() (+8 more)

### Community 40 - "UI-UX Pro Max Engine"
Cohesion: 0.15
Nodes (9): BM25, _normalize(), Apply synonym substitution before tokenizing., BM25 ranking algorithm for text search, Lowercase, normalize synonyms, split, remove punctuation, filter stopwords, Build BM25 index from documents, Score all documents against query, All indexed terms, for suggestion/typo-recovery purposes. (+1 more)

### Community 41 - "Staff & Personal Management"
Cohesion: 0.18
Nodes (14): updateStaffStatus(), Props, StaffStatusDialog(), statusLabels, AddressSchema, UpdateStaffStatusFormData, UpdateStaffStatusSchema, UploadStaffDocumentFormData (+6 more)

### Community 42 - "Design Tokens Starter"
Cohesion: 0.12
Nodes (16): $type, $value, $type, $value, $type, $value, $type, $value (+8 more)

### Community 43 - "Tailwind & Styling Engine"
Cohesion: 0.12
Nodes (9): Test ShadcnInstaller class., Test adding all components without config., Test adding all components in dry run mode., Test listing installed components when none exist., Test listing installed components when they exist., Test initialization with custom project root., Test checking for existing shadcn config., Test getting installed components without config. (+1 more)

### Community 44 - "Staff & Personal Management"
Cohesion: 0.12
Nodes (15): ContractType, CASUAL, CONTRACTOR, FULL_TIME, PART_TIME, PaginatedStaffResponse, PaymentType, BIWEEKLY (+7 more)

### Community 45 - "Client Modals & Forms"
Cohesion: 0.30
Nodes (11): createClient(), updateClient(), useClientForm(), UseClientFormOptions, ClientFormData, ClientSchema, CONTACT_FIELDS, DOMICILE_FIELDS (+3 more)

### Community 46 - "Client Tables & Listings"
Cohesion: 0.21
Nodes (11): getClientById(), EstablishmentForm(), EditarClientePage(), generateMetadata(), PageProps, metadata, NuevaSedePage(), PageProps (+3 more)

### Community 47 - "Skills Services"
Cohesion: 0.22
Nodes (11): calculateCompliance(), colorDistance(), displayPalette(), extractHexColors(), findNearestBrandColor(), fs, generateImageMagickCommand(), hexToRgb() (+3 more)

### Community 48 - "Skills Services"
Cohesion: 0.25
Nodes (13): checkManifest(), formatBytes(), formatOutput(), fs, main(), parseFilename(), path, RULES (+5 more)

### Community 49 - "Tailwind & Styling Engine"
Cohesion: 0.16
Nodes (10): main(), Tailwind CSS Configuration Generator Generate tailwind.config.js/ts with custom…, Tests for tailwind_config_gen.py, Reduce a generated TS/JS config to a bare assignable object so it can be handed…, Regression guard for the missing-comma bug between the ``theme`` block and…, The property preceding ``plugins`` must end with a comma (pure-Python check, so…, The emitted config parses as valid JS via ``node --check``., _strip_to_object() (+2 more)

### Community 50 - "Design Tokens Starter"
Cohesion: 0.15
Nodes (12): component, $type, $value, dark, semantic, $schema, $type, $value (+4 more)

### Community 51 - "News Management Module"
Cohesion: 0.19
Nodes (6): metadata, metadata, metadata, BreadcrumbItem, BreadcrumbSetter(), BreadcrumbSetterProps

### Community 52 - "UI Primitives & Elements"
Cohesion: 0.19
Nodes (8): ActivateForm(), ActivateFormProps, ActivateHero(), metadata, PageProps, ButtonLoader(), Props, FormItem

### Community 53 - "Design Tokens Starter"
Cohesion: 0.26
Nodes (11): extensions, formatReport(), fs, getFiles(), main(), parseArgs(), path, patterns (+3 more)

### Community 54 - "Design Tokens Starter"
Cohesion: 0.20
Nodes (12): $type, $value, bg, bg, padding, shadow, card, bg (+4 more)

### Community 55 - "Tailwind & Styling Engine"
Cohesion: 0.21
Nodes (6): Add all available shadcn/ui components. Args: overwrite: If True, overwrite…, List installed components. Returns: Tuple of (success, message with component…, Check if shadcn is initialized in project. Returns: True if components.json…, Get list of already installed components. Returns: List of installed component…, Read shadcn version from project package.json; fall back to a pinned default., Add shadcn/ui components. Args: components: List of component names to add…

### Community 56 - "Tailwind & Styling Engine"
Cohesion: 0.20
Nodes (6): Generate configuration file content. Returns: Configuration file as string, Generate TypeScript configuration., Generate JavaScript configuration., Format plugins array for config. Validates each plugin name against a strict…, Add indentation to JSON string., Write configuration to file. Returns: Tuple of (success, message)

### Community 57 - "Staff & Personal Management"
Cohesion: 0.27
Nodes (9): getAllEstablishments(), getStaffMemberById(), EditStaffPage(), metadata, PageProps, generateMetadata(), PageProps, StaffMemberPage() (+1 more)

### Community 58 - "Client Actions & API"
Cohesion: 0.24
Nodes (8): lookupTaxpayer(), TaxpayerStatusBadge(), TaxpayerStatusBadgeProps, useTaxpayerLookup(), TaxpayerLookupParams, TaxpayerLookupResponse, TaxpayerStatus, TaxpayerType

### Community 59 - "Clients & Establishments"
Cohesion: 0.24
Nodes (10): QuickClientSheet(), QuickClientSheetProps, SheetContent, SheetContentProps, SheetDescription, SheetFooter(), SheetHeader(), SheetOverlay (+2 more)

### Community 60 - "Staff & Personal Management"
Cohesion: 0.35
Nodes (9): useAllEstablishments(), createStaff(), updateStaff(), Props, StaffForm(), formatNumberWithDots(), parseFormattedNumber(), StaffMemberFormData (+1 more)

### Community 61 - "Skills Services"
Cohesion: 0.31
Nodes (10): extractColorsFromTable(), extractCoreAttributes(), extractHexColors(), extractImageStyle(), extractTypography(), extractVoice(), fs, generatePromptAddition() (+2 more)

### Community 62 - "Brand Design & CIP"
Cohesion: 0.25
Nodes (10): enhance_prompt(), generate_batch(), generate_logo(), load_env(), main(), Enhance the logo prompt with style and industry modifiers, Generate a logo using Gemini models with image generation Args: aspect_ratio:…, Generate multiple logo variants with different styles (+2 more)

### Community 63 - "Design Tokens Starter"
Cohesion: 0.18
Nodes (8): args, fs, minimal, MINIMAL_TOKENS, path, projectRoot, tokensPath, wrapStyle

### Community 64 - "Design Tokens Starter"
Cohesion: 0.18
Nodes (11): fast, normal, slow, $type, $value, $type, $value, primitive (+3 more)

### Community 65 - "Tailwind & Styling Engine"
Cohesion: 0.22
Nodes (7): main(), Handle shadcn/ui component installation., shadcn/ui Component Installer Add shadcn/ui components to project with…, ShadcnInstaller, Tests for shadcn_add.py, Test adding components that are already installed., Test initialization with default project root.

### Community 66 - "Tailwind & Styling Engine"
Cohesion: 0.18
Nodes (6): Test adding components with overwrite flag., Test successful component addition., Test component addition with subprocess error., Test component addition when npx is not found., Test successful addition of all components., patch

### Community 67 - "Client Modals & Forms"
Cohesion: 0.18
Nodes (6): nextConfig, next, ClientForm(), metadata, PageProps, metadata

### Community 68 - "UI Primitives & Elements"
Cohesion: 0.24
Nodes (9): date-fns, @radix-ui/react-popover, DateInput, DateInputProps, DatePicker, DatePickerProps, formatToIso(), parseIsoDate() (+1 more)

### Community 69 - "UI Primitives & Elements"
Cohesion: 0.27
Nodes (9): @radix-ui/react-dialog, DeleteConfirmDialog(), DeleteConfirmDialogProps, DialogContent, DialogDescription, DialogFooter(), DialogHeader(), DialogOverlay (+1 more)

### Community 70 - "News Management Module"
Cohesion: 0.18
Nodes (11): CompanyModule, ADS, CLIENTS, EVENTS, EXCHANGE_RATES, MEMBERS, NEWS, SCHEDULE_BREAKS (+3 more)

### Community 71 - "Design Tokens Starter"
Cohesion: 0.40
Nodes (9): flattenTokens(), fs, generateCSS(), generateTailwind(), main(), parseArgs(), path, resolveReference() (+1 more)

### Community 72 - "Design Tokens Starter"
Cohesion: 0.20
Nodes (10): fg, font-size, hover-bg, button, $type, $value, $type, $value (+2 more)

### Community 73 - "Tailwind & Styling Engine"
Cohesion: 0.22
Nodes (6): Path, Initialize generator. Args: typescript: If True, generate .ts config, else .js…, Determine default output path., Create base configuration structure., Get default content paths for framework., Any

### Community 74 - "Core Project Dependencies"
Cohesion: 0.20
Nodes (10): devDependencies, eslint, eslint-config-next, @eslint/eslintrc, postcss, tailwindcss, @types/node, @types/react (+2 more)

### Community 75 - "News Management Module"
Cohesion: 0.24
Nodes (8): class-variance-authority, @radix-ui/react-toggle, @tiptap/react, @tiptap/starter-kit, RichTextEditor(), RichTextEditorProps, Toggle, toggleVariants

### Community 76 - "Client Modals & Forms"
Cohesion: 0.22
Nodes (6): leaflet, react-leaflet, OsmMap, createVymaPin(), OsmMap(), OsmMapProps

### Community 77 - "UI Primitives & Elements"
Cohesion: 0.29
Nodes (5): LoginForm(), LoginHero(), useMouseParallax(), metadata, FormField()

### Community 78 - "Navigation & Sidebar"
Cohesion: 0.27
Nodes (7): AppSidebar(), SidebarContent, SidebarHeader, BASE_NAV_ITEMS, buildNavItems(), MODULE_NAV_REGISTRY, MenuItemType

### Community 79 - "Design Tokens Starter"
Cohesion: 0.33
Nodes (8): adjustBrightness(), { execFileSync }, extractColorsFromMarkdown(), fs, generateColorScale(), main(), path, updateDesignTokens()

### Community 80 - "Design Tokens Starter"
Cohesion: 0.28
Nodes (8): Path, Regression tests for validate-tokens.cjs. The validator used to skip any line…, A hardcoded hex on the same line as a var() token is still a violation., A line that references only tokens produces no false positives., _run(), test_flags_hardcoded_hex_sharing_line_with_token(), test_token_only_line_reports_no_violation(), CompletedProcess

### Community 81 - "UI-UX Pro Max Engine"
Cohesion: 0.31
Nodes (5): _palette_is_dark(), WCAG relative luminance of a #RRGGBB string, or None if unparseable., True when a colors.csv row's Background is a dark surface., _relative_luminance(), TestLuminance

### Community 82 - "Client Tables & Listings"
Cohesion: 0.28
Nodes (7): getEstablishmentById(), metadata, NuevoContratoPage(), PageProps, EditarSedePage(), metadata, PageProps

### Community 83 - "Staff & Personal Management"
Cohesion: 0.28
Nodes (4): metadata, metadata, TableSkeleton(), TableSkeletonProps

### Community 84 - "UI Primitives & Elements"
Cohesion: 0.36
Nodes (5): PlacesAutocomplete, PlacesAutocompleteProps, usePlacesSearch(), UsePlacesSearchOptions, PlaceResponseDto

### Community 85 - "Design Tokens Starter"
Cohesion: 0.29
Nodes (8): padding-x, input, $type, $value, focus-ring, padding-x, $type, $value

### Community 86 - "Design Tokens Starter"
Cohesion: 0.29
Nodes (8): $type, $value, $type, $value, radius, default, full, default

### Community 87 - "UI-UX Pro Max Engine"
Cohesion: 0.43
Nodes (3): detect_domain(), Auto-detect the most relevant domain from query. Matches are weighted by…, TestDomainDetection

### Community 88 - "UI-UX Pro Max Engine"
Cohesion: 0.43
Nodes (3): Pick the highest-ranked palette matching the resolved mode. Only the dark case…, _select_palette_for_mode(), TestPaletteSelection

### Community 89 - "Core Project Dependencies"
Cohesion: 0.29
Nodes (7): scripts, build, build:pack, dev, lint, start, test:cov

### Community 90 - "Design Tokens Starter"
Cohesion: 0.47
Nodes (6): sm, shadow, sm, sm, $type, $value

### Community 91 - "Design Tokens Starter"
Cohesion: 0.60
Nodes (5): $type, $value, border, border, border

### Community 92 - "Design Tokens Starter"
Cohesion: 0.60
Nodes (5): radius, radius, radius, $type, $value

### Community 93 - "Design Tokens Starter"
Cohesion: 0.60
Nodes (5): lg, $type, $value, lg, lg

### Community 94 - "UI-UX Pro Max Engine"
Cohesion: 0.60
Nodes (4): _check_file(), main(), Data integrity guardrail for ui-ux-pro-max. Stdlib-only, no pytest dependency,…, _read_rows()

### Community 96 - "Design System CLI"
Cohesion: 0.50
Nodes (3): main(), Slide Token Validator (Legacy Wrapper) Now delegates to html-token-validator.py…, Delegate to unified html-token-validator.py with --type slides.

### Community 97 - "Design Tokens Starter"
Cohesion: 0.67
Nodes (4): padding-y, padding-y, $type, $value

### Community 98 - "Design Tokens Starter"
Cohesion: 0.67
Nodes (4): xl, xl, $type, $value

### Community 99 - "Design Tokens Starter"
Cohesion: 0.67
Nodes (4): $type, $value, md, md

### Community 100 - "Design Tokens Starter"
Cohesion: 0.67
Nodes (4): $type, $value, none, none

### Community 102 - "Core Project Dependencies"
Cohesion: 0.50
Nodes (3): tailwindcss, tailwindcss-animate, @tailwindcss/typography

### Community 104 - "Design Tokens Starter"
Cohesion: 0.67
Nodes (3): destructive, $type, $value

### Community 105 - "Design Tokens Starter"
Cohesion: 0.67
Nodes (3): destructive-foreground, $type, $value

### Community 106 - "Design Tokens Starter"
Cohesion: 0.67
Nodes (3): muted, $type, $value

### Community 107 - "Design Tokens Starter"
Cohesion: 0.67
Nodes (3): primary-foreground, $type, $value

### Community 108 - "Design Tokens Starter"
Cohesion: 0.67
Nodes (3): ring, $type, $value

### Community 109 - "Design Tokens Starter"
Cohesion: 0.67
Nodes (3): secondary-foreground, $type, $value

## Knowledge Gaps
- **429 isolated node(s):** `fs`, `path`, `fs`, `path`, `fs` (+424 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 744 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **34 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `lucide-react` connect `News State & Actions` to `News Filters & Views`, `Auth & API Routing`, `News Management Module`, `Navigation & Sidebar`, `News Management Module`, `News State & Actions`, `Navigation & Sidebar`, `Client Tables & Listings`, `Staff & Personal Management`, `Core Project Dependencies`, `Staff & Personal Management`, `Staff & Personal Management`, `Client Tables & Listings`, `Staff & Personal Management`, `News Management Module`, `Client Tables & Listings`, `Client Tables & Listings`, `UI Primitives & Elements`, `Client Actions & API`, `Clients & Establishments`, `Staff & Personal Management`, `UI Primitives & Elements`, `UI Primitives & Elements`, `News Management Module`, `Client Modals & Forms`, `UI Primitives & Elements`, `Navigation & Sidebar`, `Client Tables & Listings`, `UI Primitives & Elements`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Why does `react` connect `News State & Actions` to `News Filters & Views`, `Auth & API Routing`, `News Management Module`, `Navigation & Sidebar`, `News Management Module`, `News State & Actions`, `Navigation & Sidebar`, `Client Tables & Listings`, `Core Project Dependencies`, `Staff & Personal Management`, `Client Tables & Listings`, `Staff & Personal Management`, `News Management Module`, `Client Tables & Listings`, `Staff & Personal Management`, `Client Modals & Forms`, `News Management Module`, `Clients & Establishments`, `Staff & Personal Management`, `UI Primitives & Elements`, `UI Primitives & Elements`, `News Management Module`, `Client Modals & Forms`, `UI Primitives & Elements`, `Navigation & Sidebar`, `Staff & Personal Management`, `UI Primitives & Elements`, `Navigation & Sidebar`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Why does `cn()` connect `Client Tables & Listings` to `News Filters & Views`, `News State & Actions`, `News Management Module`, `Navigation & Sidebar`, `News Management Module`, `News State & Actions`, `Navigation & Sidebar`, `Client Tables & Listings`, `Staff & Personal Management`, `Staff & Personal Management`, `Staff & Personal Management`, `News Management Module`, `Client Tables & Listings`, `Client Tables & Listings`, `UI Primitives & Elements`, `Clients & Establishments`, `Client Modals & Forms`, `UI Primitives & Elements`, `UI Primitives & Elements`, `News Management Module`, `Client Modals & Forms`, `Navigation & Sidebar`, `UI Primitives & Elements`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **What connects `fs`, `path`, `fs` to the rest of the system?**
  _429 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `News Filters & Views` be split into smaller, more focused modules?**
  _Cohesion score 0.05727605727605728 - nodes in this community are weakly interconnected._
- **Should `Auth & API Routing` be split into smaller, more focused modules?**
  _Cohesion score 0.05325140809011777 - nodes in this community are weakly interconnected._
- **Should `Brand Design & CIP` be split into smaller, more focused modules?**
  _Cohesion score 0.06079664570230608 - nodes in this community are weakly interconnected._