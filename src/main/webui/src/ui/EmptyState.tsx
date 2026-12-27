import type {ReactNode} from "react";
import {Box, Typography} from "@mui/material";

interface EmptyStateProps {
    icon?: ReactNode
    title: string
    children?: ReactNode
}

/** A quiet, left-aligned placeholder for lists that have nothing to show yet. */
function EmptyState({icon, title, children}: EmptyStateProps) {
    return (
        <Box sx={{
            display: "flex", gap: 1.5, alignItems: "flex-start", py: 2, px: 2,
            border: 1, borderColor: "divider", borderStyle: "dashed", borderRadius: 2, color: "text.secondary",
        }}>
            {icon && <Box sx={{display: "flex", pt: 0.25, "& svg": {fontSize: 22}}}>{icon}</Box>}
            <Box>
                <Typography variant="subtitle2" sx={{color: "text.primary"}}>{title}</Typography>
                {children && <Typography variant="body1" component="div">{children}</Typography>}
            </Box>
        </Box>
    );
}

export default EmptyState;
