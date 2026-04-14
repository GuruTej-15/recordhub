import toast from "react-hot-toast";

/**
 * Professional toast styling matching RecordHub's dark theme
 */
const toastBaseClass = "dark:bg-slate-900 dark:text-slate-100 shadow-2xl border border-slate-700/50";

/**
 * Success Toast - Green accent
 */
export const toastSuccess = (message) => {
  return toast.success(message, {
    duration: 4000,
    position: "top-right",
    style: {
      background: "#0f172a",
      color: "#f1f5f9",
      border: "1px solid rgba(34, 197, 94, 0.3)",
      borderRadius: "12px",
      padding: "16px",
      fontSize: "14px",
      fontWeight: "500",
      boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.5)",
    },
    icon: "✅",
    iconTheme: {
      primary: "#22c55e",
      secondary: "#0f172a",
    },
  });
};

/**
 * Error Toast - Red accent
 */
export const toastError = (message) => {
  return toast.error(message, {
    duration: 4000,
    position: "top-right",
    style: {
      background: "#0f172a",
      color: "#f1f5f9",
      border: "1px solid rgba(239, 68, 68, 0.3)",
      borderRadius: "12px",
      padding: "16px",
      fontSize: "14px",
      fontWeight: "500",
      boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.5)",
    },
    icon: "❌",
    iconTheme: {
      primary: "#ef4444",
      secondary: "#0f172a",
    },
  });
};

/**
 * Loading Toast - Blue accent
 */
export const toastLoading = (message) => {
  return toast.loading(message, {
    position: "top-right",
    style: {
      background: "#0f172a",
      color: "#f1f5f9",
      border: "1px solid rgba(99, 102, 241, 0.3)",
      borderRadius: "12px",
      padding: "16px",
      fontSize: "14px",
      fontWeight: "500",
      boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.5)",
    },
    iconTheme: {
      primary: "#6366f1",
      secondary: "#0f172a",
    },
  });
};

/**
 * Info Toast - Cyan accent
 */
export const toastInfo = (message) => {
  return toast(message, {
    duration: 4000,
    position: "top-right",
    style: {
      background: "#0f172a",
      color: "#f1f5f9",
      border: "1px solid rgba(34, 211, 238, 0.3)",
      borderRadius: "12px",
      padding: "16px",
      fontSize: "14px",
      fontWeight: "500",
      boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.5)",
    },
    icon: "ℹ️",
    iconTheme: {
      primary: "#06b6d4",
      secondary: "#0f172a",
    },
  });
};

/**
 * Warning Toast - Amber accent
 */
export const toastWarning = (message) => {
  return toast(message, {
    duration: 4000,
    position: "top-right",
    style: {
      background: "#0f172a",
      color: "#f1f5f9",
      border: "1px solid rgba(217, 119, 6, 0.3)",
      borderRadius: "12px",
      padding: "16px",
      fontSize: "14px",
      fontWeight: "500",
      boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.5)",
    },
    icon: "⚠️",
    iconTheme: {
      primary: "#d97706",
      secondary: "#0f172a",
    },
  });
};

/**
 * Promise-based toast for async operations
 */
export const toastPromise = (promise, messages) => {
  return toast.promise(promise, {
    loading: messages.loading || "Processing...",
    success: messages.success || "Success!",
    error: messages.error || "Something went wrong",
  },
  {
    position: "top-right",
    style: {
      background: "#0f172a",
      color: "#f1f5f9",
      border: "1px solid rgba(99, 102, 241, 0.3)",
      borderRadius: "12px",
      padding: "16px",
      fontSize: "14px",
      fontWeight: "500",
      boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.5)",
    },
  });
};
