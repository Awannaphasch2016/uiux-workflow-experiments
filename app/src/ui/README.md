# Studio Ledger UI kit (`src/ui`)

Import everything from `src/ui` (`import { Button, Sheet } from '../ui'`). Tokens live in `src/styles/tokens.css` (`--color-*`, `.t-*` type classes). Live preview: `/__kit` (and `/__kit/public`).
Conventions: money/figures are passed pre-formatted as strings; rows/tabs/section heads are full-bleed (they pad themselves 20px), everything else goes inside `<Pad>`/`<Stack pad>`.

## Atoms
- `Icon` `{name: IconName, size=24, tone='current'|ink|ink-2|ink-3|seal|moss|ochre|on-ink, label?}` : Icon/* set via CSS mask; decorative unless `label`. `ICON_NAMES` lists all.
- `Seal` `{size=6}` : 6x6 seal square (Seal component).
- `StatusMark` `{status: draft|opened|awaiting|paid, label?}` or `{tone: ink|seal|moss|ochre|muted, label}` : status glyph + text (QuoteRow status, P2-01, P2-05).
- `Tag` `{tone=ink|seal|moss|ochre}` : stamp-style outlined label (P1-05 แบรนด์ A / คงเหลือ / เฉพาะเจ้าของ).
- `Avatar` `{name, size=36, label?}` : monogram circle (P1-03 "B").
- `Spinner`, `cx` helpers.

## Actions
- `Button` `{variant=primary|secondary|ghost|danger, loading, disabled, fullWidth, icon}` : 52px button (P2-02 primary, P2-03 secondary, P3-03 outline with icon).
- `ButtonLink` `{to, variant, fullWidth, icon}` : router link styled as Button.
- `IconButton` `{icon, label (required), variant=plain|outline|ink}` : 44x44 (P1-04 "+", "more", filter).
- `LoadMore` `{onClick, loading}` : "โหลดเพิ่ม".
- `BottomActionBar` `{children}` : sticky bottom bar with 1-2 buttons (P2-03, P3-02, P1-05).

## Forms (label above, Caption ink-3, error text, `required` adds "(จำเป็น)")
- `TextField` `{label, required, hint, error, mono, ...input}` (P1-01, P2-02).
- `TextArea` `{label, ...}` (P3-01 หมายเหตุ).
- `Select` `{label, options, placeholder}`.
- `NumberField` `{label, value: string, onChange(string), prefix, suffix}` : decimal keypad, right aligned.
- `DateField` `{label, ...}` : native date input (ISO value).
- `SearchField` `{label='ค้นหา', ...input}` (P1-04).
- `SegmentedToggle` `{legend, options, value, onChange}` : มี VAT / ไม่มี VAT (P2-02), real radios.
- `Stepper` `{value, onChange, min, max, step, label}` : − qty + (P3-01).

## Layout
- `TopBar` `{title, onBack|backTo, backLabel, actions, mono}` : back + Trirong title + actions (P1-05, P2-02, P2-05 mono, P3-03).
- `PageTitle` `{children, action}` : Display/L title with right action (P1-04, P2-01).
- `WarehouseSwitcher` `{name, onClick}` : store pill (P1-03).
- `Tabs` `{items:[{id,label}], value, onChange, label, idPrefix}` : underline tabs, arrow-key navigation (P1-04, P2-01).
- `Sheet` `{title?, titleAside?, flush?, tone=sheet|sunk, as}` : card (all sheets; titled head = P1-05 lots, P3-01 photos).
- `SectionHeader` `{variant=group|seal|numbered, number, action}` : group head (P1-03 "ทางลัด"), seal head (P2-03, P3-03), numbered "▪ 1 ค่าสินค้า" (P2-02).
- `Rule` `{double?}` : hairline / double rule.
- `TableScroll` `{label, children}` : wide tables scroll inside it.
- `Pad`, `Stack {gap, pad}`, `Grid2` : spacing helpers.

## Rows / data display
- `ProductRow` `{name, sku, brand, price, qty, low, thumbSrc, to|onClick}` (P1-03 low stock, P1-04).
- `QuoteRow` `{docNo, vatLabel, customer, summary, total, status, to|onClick}` (P2-01).
- `ColumnHead` `{left, right}` : list column heads (P2-01).
- `ListRow` `{title, subtitle, meta, leading, figure, figureSub, figureTone, inset, to|onClick}` : generic two-line row (P1-05 lots, P2-02 item lines, P3-01 requirement rows with Stepper as `figure`, P3-02 totals, P3-05 stock rows).
- `Thumb` `{src?, size}` : sunk thumbnail with image icon.
- `LedgerLine` `{label, value, variant=default|deduction|total}` (P2-03).
- `HeroCard` `{label, figure, meta[]}` : dark ink "today" card (P1-03).
- `StatTile` `{label, figure, note, noteTone}` + `StatGrid` : KPI sheets (P1-03).
- `ShortcutTile` `{icon, label, to|onClick}` + `ShortcutGrid` (P1-03).
- `PhotoTile` `{kind=camera|image|more, label, src, onClick}` + `PhotoGrid` (P3-01, P3-02, P3-05).
- `Timeline` `{items:[{id,label,time,current}]}` (P2-05).

## Feedback / overlays
- `Banner` `{tone=success|note|info|error, kicker, heading}` : moss block (P2-05), ochre rule note (P3-03), ink-2 rule info (P3-02).
- `EmptyState` `{title, description, action, icon}`; `ErrorState` `{message, description, onRetry}` : "ลองใหม่".
- `Skeleton` `{rows, variant=row|block, delay=300}` : placeholder appears after 300 ms; `role=status`.
- `UiProvider` : wrap the app once (mounts toasts + confirm).
- `useToast()` : `.success(msg)` (5 s), `.error(msg)` (persists until "ปิด"), `.info(msg)`. Live regions: `role=status` and `role=alert`.
- `useConfirm()` : `await confirm({title, message?, names?, confirmLabel, cancelLabel?, danger?}) => boolean`. `ConfirmDialog` is the controlled form.
- `Dialog` `{open, onClose, title, actions, dismissible}` : focus trap, Esc, focus returns to opener.

## App shell (`src/app`)
- `AppShell` `{activePath, navItems=NAV_ITEMS, moreItems, header, brand, hideNav, wide, children}` : <1024px header + content + bottom `NavBar`; >=1024px sidebar (+ "เพิ่มเติม") and a centered 720px column (`wide` = 1040px). No domain/state imports.
- `NavBar`, `NAV_ITEMS`, `isNavActive` (`nav.ts`).
- `PublicLayout` `{brandMark, brandName, footer}` : single column, no nav, max 480px (P2-04, P3-03 public links).
- Pages with a `BottomActionBar` on mobile should pass `hideNav` (as the Figma screens do); otherwise the bar sticks above the NavBar.
