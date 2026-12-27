import {createContext, type ReactNode, useCallback, useContext, useState} from "react";
import {Alert, type AlertColor, Snackbar} from "@mui/material";

type Notify = (message: string, severity?: AlertColor) => void;

const ToastContext = createContext<Notify | null>(null);

interface Toast {
    key: number
    message: string
    severity: AlertColor
}

/**
 * One snackbar for the whole app: every action confirms itself ("Ajouté à l'envoi", "CSV téléchargé").
 * A new toast replaces the current one: a queue would only delay feedback about the latest action.
 */
export function ToastProvider({children}: { children: ReactNode }) {
    const [toast, setToast] = useState<Toast | null>(null);
    const [open, setOpen] = useState(false);

    const notify = useCallback<Notify>((message, severity = "success") => {
        setToast({key: Date.now(), message, severity});
        setOpen(true);
    }, []);

    return (
        <ToastContext.Provider value={notify}>
            {children}
            <Snackbar
                key={toast?.key}
                open={open}
                autoHideDuration={toast?.severity === "error" ? 8000 : 3500}
                onClose={(_, reason) => reason !== "clickaway" && setOpen(false)}
                anchorOrigin={{vertical: "bottom", horizontal: "center"}}
                // Above the phone's bottom navigation and basket bar.
                sx={{bottom: {xs: 136, md: 24}}}
            >
                <Alert
                    onClose={() => setOpen(false)}
                    severity={toast?.severity ?? "success"}
                    variant="filled"
                    sx={{width: "100%", alignItems: "center"}}
                >
                    {toast?.message}
                </Alert>
            </Snackbar>
        </ToastContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast(): Notify {
    const notify = useContext(ToastContext);
    if (!notify) {
        throw new Error("useToast must be used inside <ToastProvider>");
    }
    return notify;
}
