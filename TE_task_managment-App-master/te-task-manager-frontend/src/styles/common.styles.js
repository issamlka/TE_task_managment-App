import theme from "../theme";

// ─── Layout ───────────────────────────────────────────────
export const layout = {
  container: { minHeight: "100vh", backgroundColor: "#f3f4f6" },
  content: { padding: "1rem 1rem 2rem", maxWidth: "1200px", margin: "0 auto" },
  contentWide: {
    padding: "1rem 1rem 2rem",
    maxWidth: "1400px",
    margin: "0 auto",
  },
  contentNarrow: {
    padding: "1rem 1rem 2rem",
    maxWidth: "900px",
    margin: "0 auto",
  },
};

// ─── Typography ───────────────────────────────────────────
export const typography = {
  pageTitle: { color: "#111827", marginBottom: "0.25rem" },
  pageSubtitle: { color: "#6b7280", margin: 0 },
  sectionTitle: { color: "#374151", margin: "0 0 0.75rem 0", fontSize: "1rem" },
};

// ─── Feedback ─────────────────────────────────────────────
export const feedback = {
  error: {
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    padding: "0.75rem",
    borderRadius: "4px",
    marginBottom: "1rem",
  },
  loadingText: { textAlign: "center", color: "#6b7280", padding: "2rem" },
  loadingScreen: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
    color: "#6b7280",
    fontSize: "1.2rem",
  },
  noData: { textAlign: "center", padding: "2rem", color: "#9ca3af" },
};

// ─── Form ─────────────────────────────────────────────────
export const form = {
  field: { marginBottom: "1rem", flex: 1, minWidth: 0 },
  label: {
    display: "block",
    marginBottom: "0.5rem",
    fontSize: "0.9rem",
    fontWeight: "500",
    color: "#374151",
  },
  input: {
    backgroundColor: "white",
    color: "black",
    width: "100%",
    padding: "0.6rem",
    border: "1px solid #d1d5db",
    borderRadius: "4px",
    fontSize: "0.9rem",
    boxSizing: "border-box",
  },
  textarea: {
    backgroundColor: "white",
    color: "black",
    width: "100%",
    padding: "0.6rem",
    border: "1px solid #d1d5db",
    borderRadius: "4px",
    fontSize: "0.9rem",
    fontFamily: "inherit",
    resize: "vertical",
    boxSizing: "border-box",
  },
  multiSelect: {
    backgroundColor: "white",
    color: "black",
    width: "100%",
    padding: "0.6rem",
    border: "1px solid #d1d5db",
    borderRadius: "4px",
    fontSize: "0.9rem",
    minHeight: "100px",
    boxSizing: "border-box",
  },
  // row wraps on mobile
  row: {
    display: "flex",
    gap: "1rem",
    marginBottom: "0",
    flexWrap: "wrap",
  },
  formError: {
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    padding: "0.75rem",
    borderRadius: "4px",
    marginBottom: "1rem",
    fontSize: "0.9rem",
  },
};

// ─── Buttons ──────────────────────────────────────────────
export const buttons = {
  primary: {
    backgroundColor: theme.primary,
    color: "#ffffff",
    border: "none",
    padding: "0.6rem 1.25rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.9rem",
    fontWeight: "500",
    whiteSpace: "nowrap",
  },
  cancel: {
    backgroundColor: "#f3f4f6",
    color: "#374151",
    border: "none",
    padding: "0.6rem 1.25rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.9rem",
    fontWeight: "500",
  },
  cancelOutline: {
    backgroundColor: "#ffffff",
    color: "#374151",
    border: "1px solid #d1d5db",
    padding: "0.6rem 1.25rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.95rem",
  },
  edit: {
    backgroundColor: "#fef3c7",
    color: "#d97706",
    border: "none",
    padding: "0.3rem 0.75rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.8rem",
    whiteSpace: "nowrap",
  },
  delete: {
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    border: "none",
    padding: "0.3rem 0.75rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.8rem",
    whiteSpace: "nowrap",
  },
  view: {
    backgroundColor: "#e0f2fe",
    color: "#0369a1",
    border: "none",
    padding: "0.3rem 0.75rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.8rem",
    whiteSpace: "nowrap",
  },
};

// ─── Badges ───────────────────────────────────────────────
const badgeBase = {
  padding: "0.2rem 0.6rem",
  borderRadius: "9999px",
  fontSize: "0.75rem",
  fontWeight: "600",
  display: "inline-block",
  whiteSpace: "nowrap",
};

export const badges = {
  high: { ...badgeBase, backgroundColor: "#ea6565", color: "#ffffff" },
  ongoing: { ...badgeBase, backgroundColor: "#eb9e47", color: "#ffffff" },
  medium: { ...badgeBase, backgroundColor: "#62bcb4", color: "#ffffff" },
  low: { ...badgeBase, backgroundColor: "#a4a4a4", color: "#ffffff" },
  closed: { ...badgeBase, backgroundColor: "#16a34a", color: "#ffffff" },
  onHold: { ...badgeBase, backgroundColor: "#58a1e9", color: "#ffffff" },
  admin: { ...badgeBase, backgroundColor: "#fef3c7", color: "#d97706" },
  user: { ...badgeBase, backgroundColor: "#dbeafe", color: "#2563eb" },
  shiftMorning: { ...badgeBase, backgroundColor: "#87e6f9", color: "#0e7490" },
  shiftAfternoon: {
    ...badgeBase,
    backgroundColor: "#374ced",
    color: "#ffffff",
  },
  shiftNight: { ...badgeBase, backgroundColor: "#9b02d2", color: "#ffffff" },
  person: {
    ...badgeBase,
    backgroundColor: "#dbeafe",
    color: "#2563eb",
    padding: "0.3rem 0.75rem",
    fontSize: "0.85rem",
    fontWeight: "500",
  },
};

// ─── Table ────────────────────────────────────────────────
export const tableStyles = {
  container: {
    backgroundColor: "#ffffff",
    borderRadius: "8px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    overflow: "hidden",
  },
  containerOverflow: {
    backgroundColor: "#ffffff",
    borderRadius: "8px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    overflowX: "auto",
    WebkitOverflowScrolling: "touch",
  },
  toolbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "0.75rem 1rem",
    borderBottom: "1px solid #ebe5e5",
    flexWrap: "wrap",
    gap: "0.75rem",
  },
  count: { fontSize: "0.9rem", color: theme.dark },
  searchInput: {
    backgroundColor: "#f9fafb",
    color: "#000000",
    padding: "0.5rem 1rem",
    border: "1px solid #d1d5db",
    borderRadius: "4px",
    fontSize: "0.9rem",
    width: "100%",
    maxWidth: "300px",
    boxSizing: "border-box",
    outline: "none",
  },
  table: { width: "100%", borderCollapse: "collapse" },
  head: { backgroundColor: "#f9fafb" },
  th: {
    padding: "0.75rem 1rem",
    textAlign: "left",
    fontSize: "0.85rem",
    fontWeight: "600",
    color: "#374151",
    borderBottom: "1px solid #e5e7eb",
    whiteSpace: "nowrap",
  },
  thCenter: {
    textAlign: "center",
    padding: "0.75rem 0.6rem",
    fontSize: "0.85rem",
    fontWeight: "600",
    color: "#374151",
    borderBottom: "1px solid #e5e7eb",
    whiteSpace: "nowrap",
  },
  row: { borderBottom: "1px solid #f3f4f6" },
  td: { padding: "0.75rem 1rem", color: "#374151", fontSize: "0.9rem" },
  tdCenter: {
    padding: "0.6rem",
    color: "#374151",
    fontSize: "0.9rem",
    verticalAlign: "middle",
    textAlign: "center",
    maxWidth: "170px",
    overflow: "hidden",
  },
  actions: { display: "flex", gap: "0.5rem" },
  actionsCenter: { display: "flex", gap: "0.5rem", justifyContent: "center" },
};

// ─── Pagination ───────────────────────────────────────────
export const paginationStyles = {
  wrapper: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "0.4rem",
    padding: "0.75rem 1rem",
    borderTop: "1px solid #ebe5e5",
    flexWrap: "wrap",
  },
  btn: {
    padding: "0.4rem 0.65rem",
    border: "1px solid #d1d5db",
    borderRadius: "4px",
    backgroundColor: "#ffffff",
    color: "#374151",
    cursor: "pointer",
    fontSize: "0.85rem",
  },
};

// ─── Modal ────────────────────────────────────────────────
export const modalStyles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
    padding: "1rem",
  },
  box: {
    backgroundColor: "#ffffff",
    borderRadius: "8px",
    padding: "1.5rem",
    width: "100%",
    maxWidth: "600px",
    maxHeight: "90vh",
    overflowY: "auto",
    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
  },
  boxSmall: {
    backgroundColor: "#ffffff",
    borderRadius: "8px",
    padding: "1.5rem",
    width: "100%",
    maxWidth: "480px",
    maxHeight: "90vh",
    overflowY: "auto",
    boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
  },
  title: {
    margin: "0 0 1.5rem 0",
    fontSize: "1.3rem",
    fontWeight: "600",
    color: theme.primary,
  },
  buttons: {
    display: "flex",
    gap: "1rem",
    justifyContent: "flex-end",
    marginTop: "2rem",
    flexWrap: "wrap",
  },
};

// ─── Page Header ──────────────────────────────────────────
export const pageHeader = {
  wrapper: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "1.5rem",
    flexWrap: "wrap",
    gap: "0.75rem",
  },
  wrapperCenter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1.5rem",
    flexWrap: "wrap",
    gap: "0.75rem",
  },
};
