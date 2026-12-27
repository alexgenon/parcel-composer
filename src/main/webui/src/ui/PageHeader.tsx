import type {ReactNode} from "react";
import {Box, Typography} from "@mui/material";

interface PageHeaderProps {
    title: string
    meta?: ReactNode
    actions?: ReactNode
}

function PageHeader({title, meta, actions}: PageHeaderProps) {
    return (
        <Box sx={{display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: 2, mb: 3}}>
            <Typography variant="h1">{title}</Typography>
            {meta && <Typography variant="body1" sx={{color: "text.secondary"}}>{meta}</Typography>}
            {actions && <Box sx={{ml: "auto", display: "flex", gap: 1}}>{actions}</Box>}
        </Box>
    );
}

export default PageHeader;
