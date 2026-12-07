// Shared record shapes for the app's persisted data (`data.*` in state.js).
// These are ambient globals (the scripts share one global scope), so JSDoc can use them directly:
//   /** @param {ClientPO} po */
// Fields marked optional are ones legacy or partially-migrated records may omit.

/** One line on a client or supplier purchase order. */
interface PoLine {
  item: string;
  code: string;
  brand: string;
  qty: number;
  uom: string;
  price: number;
  discount?: number;
  discountReason?: string;
  lot?: string;
  expiry?: string;
  serial?: string;
  vatCode?: string;
  sourceBranch?: string;
  branch?: string;
  receivedQty?: number;
  requestedQty?: number;
  requestedLot?: string;
  requestedExpiry?: string;
  dispatchedQty?: number;
  dispatchedLot?: string;
  dispatchedExpiry?: string;
}

interface PoHistoryEntry {
  date: string;
  /** ISO time of the entry (newer entries; `date` is the display text). */
  at?: string;
  status: string;
  note?: string;
  by?: string;
}

/** Client purchase order (data.purchaseOrders). Separate system from supplier POs. */
interface ClientPO {
  id: string;
  client: string;
  area: string;
  salesperson: string;
  /** Branch the order ships from (stock is reserved there; invoices default to it). */
  sourceBranch?: string;
  date: string;
  lines: PoLine[];
  status: string;
  completedType?: string;
  history?: PoHistoryEntry[];
  [extra: string]: any;
}

/** Supplier / inventory purchase order (data.inventoryPurchaseOrders). */
interface InventoryPO {
  id: string;
  supplier: string;
  branch: string;
  date: string;
  terms: number;
  status: string;
  lines?: PoLine[];
  history?: PoHistoryEntry[];
  createdByUser?: string;
  receivedBy?: string;
  receivingBranch?: string;
  approvedBy?: string;
  cancelledBy?: string;
  /** Delivery date the supplier committed to (YYYY-MM-DD), for on-time %. */
  promisedDate?: string;
  [extra: string]: any;
}

/** One Inventory -> Stocks row (data.inventory): an item/branch/lot with a quantity. */
interface StockRow {
  code: string;
  item: string;
  brand: string;
  branch: string;
  lot: string;
  serial?: string;
  expiry: string;
  qty: number;
  min: number;
  note?: string;
  archived?: boolean;
  /** Server-attached {record key, qty as stored when loaded}; never stored (see rebaseStockRows). */
  _stockBase?: { key: string; qty: number };
  [extra: string]: any;
}

/** One line on a sales invoice (SI / TS / DR). */
interface SaleLine extends PoLine {
  sourceBranch?: string;
  branch?: string;
}

/** Sales invoice / transmittal slip / delivery receipt (data.sales). */
interface Sale {
  id: string;
  documentNo: string;
  createdBy?: string;
  type: string;
  client: string;
  area: string;
  po: string;
  date: string;
  net: number;
  paid: number;
  status: string;
  amount: number;
  discount?: number;
  discountReason?: string;
  terms?: number;
  salesperson?: string;
  agent?: string;
  dealer?: string;
  division?: string;
  lines?: SaleLine[];
  noPo?: boolean;
  migrated?: boolean;
  replacementId?: string;
  deliveryStatus?: string;
  vatCode?: string;
  siNumber?: string;
  taxTreatment?: string;
  withholdingTax?: boolean | number;
  expandedWithholdingTax?: boolean | number;
  cancelledFrom?: string | null;
  cancelledBy?: string;
  cancelledAt?: string;
  cancelReason?: string;
  // Older single-line invoices keep the line on the invoice itself.
  item?: string;
  code?: string;
  brand?: string;
  qty?: number;
  uom?: string;
  price?: number;
  lot?: string;
  expiry?: string;
  sourceBranch?: string;
  branch?: string;
}

/** Login account row (data.users). */
interface AppUser {
  email: string;
  username?: string;
  name: string;
  role: string;
  id?: string;
  disabled?: boolean;
  inviteStatus?: string;
  [extra: string]: any;
}

interface Bank { name: string; account?: string; [extra: string]: any }

/** Payment request / CV (data.paymentRequests). */
/** One cheque in a "Multiple Cheques" collection. */
interface ChequeLine {
  reference: string;
  chequeDate: string;
  amount?: number;
}

interface PaymentRequest {
  id: string;
  cvNo: string;
  client?: string;
  invoice?: string;
  status: string;
  requestStatus: string;
  total: number;
  date?: string;
  history: PoHistoryEntry[];
  paymentConfirmed?: boolean;
  paymentType?: string;
  employee?: string;
  amount?: number;
  gross?: number;
  items?: { amount?: number; netAmount?: number; invoice?: string }[];
  invoices?: string[];
  withholdingTax?: boolean | number;
  expandedWithholdingTax?: boolean | number;
  bank?: string;
  bankAccount?: string;
  cheque?: string;
  chequeDate?: string;
  /** "Multiple Cheques" collections: one entry per cheque received. */
  cheques?: ChequeLine[];
  transferDate?: string;
  preparedBy?: string;
  createdAt?: string;
  createdByUser?: string;
  approvedBy?: string;
  approvedAt?: string;
  completedBy?: string;
  completedAt?: string;
  cancelledBy?: string;
  cancelledAt?: string;
  cancelReason?: string;
}

interface Employee { name: string; birthday?: string; archived?: boolean; [extra: string]: any }

/** In-app notification (data.notifications). */
interface AppNotification {
  key?: string;
  status: string;
  generated?: boolean;
  type?: string;
  message?: string;
  section?: string;
  record?: string;
  date?: string;
  audience?: string[] | null;
  targetUser?: string | null;
  [extra: string]: any;
}

interface ProductIssue { id: string; status: string; history: PoHistoryEntry[]; [extra: string]: any }

/** Client masterlist entry (data.clients). */
interface Client {
  name: string;
  /** Name of the client's price list (data.priceLists); none = standard item list prices. */
  priceList?: string;
  area: string;
  dealer?: string;
  division?: string;
  code?: string;
  contact?: string;
  salesperson?: string;
  terms?: number;
  creditLimit: number;
  tin?: string;
  address?: string;
  withholdingTax?: boolean;
  expandedWithholdingTax?: boolean;
  // Masterlist entries keep a list; imported ones keep the text from the spreadsheet.
  docs?: string | string[];
  migrated?: boolean;
  status?: string;
  archived?: boolean;
}

/** Product/service masterlist entry (data.items). */
interface MasterItem {
  code: string;
  name: string;
  brand: string;
  uom?: string;
  price: number;
  cost?: number;
  /** Supplier order multiple (units per pack/case); reorder suggestions round up to it. */
  packSize?: number;
  /** No list price: sold at a price quoted per deal (Recon skips list-price checks). */
  quotedPerDeal?: boolean;
  /** Minimum quantity on hand across all branches. */
  minLevel?: number;
  category?: string;
  archived?: boolean;
  [extra: string]: any;
}

/** A client price list (data.priceLists): own prices per item and/or a discount off list price. */
interface PriceList { id: string; name: string; discountPct?: number; prices?: { code: string; price: number }[]; from?: string; to?: string; active?: boolean; note?: string; updatedAt?: string; updatedBy?: string }

interface Supplier { name: string; brand?: string; archived?: boolean; [extra: string]: any }

/** Collection receipt (data.payments). */
interface Payment {
  receiptNo: string;
  method: string;
  collectionStatus: string;
  amount?: number;
  appliedToInvoice?: boolean;
  client?: string;
  invoice: string;
  paymentRequestCvNo?: string;
  bank?: string;
  bankAccount?: string;
  transferDate?: string;
  reference?: string;
  tag?: string;
  date?: string;
  dateRecorded?: string;
  dateCollected?: string;
  postedDate?: string;
  postedReminderKey?: string;
  chequeDate?: string;
  cheques?: unknown[];
  statusHistory?: unknown[];
  voided?: boolean;
  /** Own record key (`CV|invoice` or `CV|invoice|C<n>`); older payments are keyed by receiptNo. */
  id?: string;
  /** Multiple Cheques: which cheque (0-based, request.cheques order) this slice belongs to. */
  chequeIndex?: number;
  chequeNo?: string;
  /** Company bank account (Masterlists → Banks) it was deposited into, set when marked Deposited. */
  depositBank?: string;
  depositBankAccount?: string;
  depositedAt?: string;
}

interface Payable {
  id: string;
  amount: number;
  paid: number;
  supplier: string;
  date: string;
  status: string;
  requestStatus: string;
  createdByUser?: string;
  approvedBy?: string;
  approvedAt?: string;
  cancelledBy?: string;
  cancelledAt?: string;
  method?: string;
  bank?: string;
  cheque?: string;
  chequeDate?: string;
  grossAmount?: number;
  withholdingTax?: number;
  total?: number;
  item?: string;
  items?: unknown[];
  qty?: number;
  uom?: string;
  paymentConfirmed?: boolean;
  /** When the supplier expects payment (YYYY-MM-DD). */
  dueDate?: string;
  requestNote?: string;
  withholdingTax1?: number;
  withholdingTax2?: number;
}
interface Replenishment {
  id: string;
  requestStatus: string;
  status: string;
  amount: number;
  total?: number;
  paid?: number;
  createdByUser?: string;
  cancelledBy?: string;
  cancelledAt?: string;
  date?: string;
  type?: string;
  label?: string;
  source?: string;
  office?: string;
  employeeName?: string;
  requester?: string;
  file?: unknown;
  items?: unknown[];
  method?: string;
  bank?: string;
  cheque?: string;
  chequeDate?: string;
  approvedAt?: string;
  approvedBy?: string;
  paymentConfirmed?: boolean;
  returnedBy?: string;
  returnedAt?: string;
  returnReason?: string;
  resubmittedAt?: string;
  history?: PoHistoryEntry[];
}
interface CollectionContact { client: string; area: string; status: string; [extra: string]: any }
interface PendingTransfer { id: string; status: string; code?: string; lot?: string; from?: string; to?: string; lines: any[]; [extra: string]: any }
interface ImportBatch { id: string; date: string; module: string; status: string; [extra: string]: any }
/**
 * An installed unit (older records only have client/equipment/serial/installDate/warrantyEnd/status).
 * contractStatus: "none" | "quoted" | "active"; lastPm / pmScheduledFor are YYYY-MM-DD.
 */
interface Warranty {
  serial?: string; client?: string; warrantyEnd?: string; installDate?: string; equipment?: string;
  model?: string; unitType?: string; branch?: string; contractStatus?: string; contractEnd?: string;
  lastPm?: string; pmScheduledFor?: string; pmEngineer?: string; pmEventIds?: string[]; history?: PoHistoryEntry[];
  [extra: string]: any;
}
/** A warranty claim: Open → Part received → Old part returned → Credited. */
interface WarrantyClaim {
  id: string; serial: string; client?: string; model?: string; ticketId?: string; issue?: string; part?: string;
  partCost: number; rma?: string; status: string; openedAt?: string; creditedAt?: string; cancelled?: boolean;
  history?: PoHistoryEntry[]; [extra: string]: any;
}

interface ImportCheckRow { row: number; kind: string; status: string; issues: string; [extra: string]: any }
interface StockReceipt { id: string; status: string; poId?: string; lines: any[]; [extra: string]: any }
interface DemoRequest { id: string; status: string; client?: string; items?: any[]; [extra: string]: any }
interface MemoRecord { id: string; [extra: string]: any }
interface PrintTemplate { type: string; [extra: string]: any }
interface CreditInvoiceRequest { id: string; status: string; [extra: string]: any }

/** The slices of app state that have precise types; every other collection stays loosely typed. */
/** Monthly budget for one expense classification (optionally one office); Superadmin/CEO/Admin edit. */
interface ExpenseBudget { id: string; category: string; office?: string; monthly: number; updatedBy?: string; updatedAt?: string }
/** A cost that repeats (rent, utilities, subscriptions) so the cash forecast and budgets can expect it. */
interface RecurringCost { id: string; name: string; category: string; office?: string; amount: number; every: "Monthly" | "Quarterly" | "Yearly"; nextDue: string; payee?: string; active?: boolean; updatedBy?: string; updatedAt?: string }

/** Item Forecast settings as stored (data.forecastSettings[0]); Superadmin/CEO edit. */
interface ForecastSettingsRecord { id: string; safetyDays?: number; coverDays?: number; defaultLeadDays?: number; supplierLeadDays?: Record<string, number>; updatedBy?: string; updatedAt?: string }

interface AppData {
  purchaseOrders: ClientPO[];
  inventoryPurchaseOrders: InventoryPO[];
  inventory: StockRow[];
  clients: Client[];
  items: MasterItem[];
  suppliers: Supplier[];
  payments: Payment[];
  payables: Payable[];
  replenishments: Replenishment[];
  collectionContacts: CollectionContact[];
  pendingTransfers: PendingTransfer[];
  imports: ImportBatch[];
  warranties: Warranty[];
  sales: Sale[];
  users: AppUser[];
  banks: Bank[];
  paymentRequests: PaymentRequest[];
  employees: Employee[];
  notifications: AppNotification[];
  productIssues: ProductIssue[];
  stockReceipts: StockReceipt[];
  inventoryDemoRequests: DemoRequest[];
  memos: MemoRecord[];
  calendarEvents: CalendarEvent[];
  printTemplates: PrintTemplate[];
  pendingCreditInvoices: CreditInvoiceRequest[];
  expenseBudgets: ExpenseBudget[];
  /** Support Tracker settings (one record, id "support-settings"): response targets, engineers' home branches. */
  supportSettings: { id: string, targets?: any, engineerBranches?: Record<string, string>, [extra: string]: any }[];
  /** Parts claimed back from the principal for warranty repairs (Warranty → Claims). */
  warrantyClaims: WarrantyClaim[];
  /** One record, id "warranty-settings": PM interval in months per model. */
  warrantySettings: { id: string, pmMonths?: Record<string, number>, defaultPmMonths?: number, [extra: string]: any }[];
  recurringCosts: RecurringCost[];
  priceLists: PriceList[];
  /** Item Forecast settings: one record, id "settings" (see forecastSettingsFrom). */
  forecastSettings: ForecastSettingsRecord[];
  [collection: string]: any;
}

/** Persisted data as it arrives from storage/the server: every collection is an array, but records may be legacy-shaped. */
interface RawData {
  [key: string]: any;
  clients: any[]; items: any[]; suppliers: any[]; employees: any[]; inventory: any[]; sales: any[];
  pendingTransfers: any[]; payables: any[]; replenishments: any[]; payments: any[]; purchaseOrders: any[];
  inventoryPurchaseOrders: any[]; inventoryDemoRequests: any[]; collectionContacts: any[]; productIssues: any[];
}

/** Cloudflare Worker environment (vars, secrets and bindings). Loosely typed: bindings are only used inside src/. */
interface WorkerEnv {
  ENVIRONMENT?: string;
  [binding: string]: any;
}

// ---- Worker: authorization and money rules (src/worker.js) ----
type AppRole = "Superadmin" | "CEO" | "Admin" | "Accounting" | "Sales" | "Logistics" | "HR" | "Engineering" | "Product Specialist";
type AccessMode = "view" | "edit";

/** The signed-in user as built by profileForUser(). Every permission decision reads from this. */
/** A shared Calendar schedule entry. Soft-deleted with `removed` (there is no record delete). */
interface CalendarEvent {
  id: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM (24h) */
  time: string;
  createdBy: string;
  createdByUser: string;
  /** Creator's role, stamped by the server; drives the department color. */
  createdByRole?: string;
  createdAt: string;
  /** Who the event is for (e.g. the engineer doing a PM visit). */
  assigneeEmail?: string;
  assigneeName?: string;
  /** deliveries | arrivals | service | moneyin | moneyout | internal (CalendarRules.TYPES). */
  type?: string;
  /** No time: the whole day (time is ""). */
  allDay?: boolean;
  /** Only people at this branch see it. */
  branch?: string;
  note?: string;
  /** Added by an action elsewhere: "support-visit" (sourceId = ticket) or "warranty-pm" (sourceId = unit serial). */
  source?: string;
  sourceId?: string;
  /** Only people who can open this module see it. */
  module?: string;
  removed?: boolean;
  removedBy?: string;
}

interface Profile {
  id: string;
  /** Taken from profiles.full_name, which can be empty. */
  name: string | null | undefined;
  email: string;
  role: AppRole;
  branch: string;
  phone: string;
  modules: string[];
  customPermissions: { enabled: boolean; view: string[]; edit: string[] };
  passwordKycDue: boolean;
  themePreference: "dark" | "light";
  /** Set while a Superadmin/CEO previews another role: their real role. */
  previewOf?: AppRole;
  /** Account settings, sent with login and /api/auth/me only (src/account.js). */
  preferences?: UserPreferences;
  notificationSettings?: NotificationSetting[];
  passwordAge?: PasswordAge;
}

/** Account settings → Preferences (user_preferences row; src/account.js preferencesFromRow). */
interface UserPreferences {
  displayName: string; avatar: string; sound: boolean; welcome: "daily" | "every" | "off";
  startPage: "dashboard" | "inventory" | "sales" | "last"; rowsPerPage: number; defaultBranch: string;
  dailySummary: boolean; quietHoursEnabled: boolean; quietStart: string; quietEnd: string; passwordChangedAt: string;
}
/** One row of the Account settings notification matrix. */
interface NotificationSetting { type: "approvals" | "stock" | "money" | "service" | "recon" | "security"; label: string; sub: string; inApp: boolean; email: boolean; locked: boolean }
interface PasswordAge { days: number | null; dueInDays: number | null; status: "ok" | "due-soon" | "overdue" | "unknown" }

/** A row of the Supabase profiles table, before profileForUser() turns it into a Profile. */
interface ProfileRow {
  id: string; email: string; full_name?: string | null; role: AppRole; base_role?: AppRole | null; branch?: string | null; phone?: string | null;
  is_superadmin?: boolean; password_confirmed_at?: string | null; created_at?: string | null; theme_preference?: string | null;
}

interface ModulePermissionRow { module_key: string; can_view: boolean; can_edit: boolean }

/**
 * One row of app_records. `data` comes from the client on writes, so it is `unknown` field by field:
 * the rules must coerce or check a value before trusting it.
 */
interface AppRecordRow<T = Record<string, unknown>> { module_name: string; record_key: string; data: T; [column: string]: unknown }
type StoredRow<T = Record<string, unknown>> = Pick<AppRecordRow<T>, "record_key" | "data">;

/** A sales line as submitted by a client. Numbers may arrive as anything until Number() checks them. */
interface IncomingSaleLine { item?: string; code?: string; qty?: unknown; price?: unknown; sourceBranch?: string; branch?: string; lot?: string; expiry?: string }
interface IncomingSale extends IncomingSaleLine {
  documentNo?: string; client?: string; type?: string;
  amount?: unknown; net?: unknown; discount?: unknown; paid?: unknown; status?: string;
  migrated?: boolean; noPo?: boolean;
  lines?: IncomingSaleLine[];
}
interface ClientRowData { name?: string; creditLimit?: unknown; archived?: boolean; salesperson?: string }
interface InventoryRowData { code?: string; branch?: string; lot?: string; qty?: unknown }
interface DemoRequestData { status?: string; lines?: { type?: string }[] }
interface PoRowData { id?: string; client?: string; status?: string }
interface ReceivingLineInput { code?: string; qty?: unknown; branch?: string; lot?: string; expiry?: string }
