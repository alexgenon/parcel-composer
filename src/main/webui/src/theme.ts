import {createTheme} from "@mui/material/styles";

/** Atelier palette: cool neutrals, ink for text and actions, raspberry "thread" used sparingly. */
export const atelier = {
    paper: "#F3F5F8",
    surface: "#FFFFFF",
    ink: "#1B1D22",
    muted: "#5A6375",
    line: "#D7DCE3",
    thread: "#B4235F",
    success: "#1F7A5C",
    error: "#B3261E",
} as const;

const headingFont = "'Barlow Condensed', 'Arial Narrow', sans-serif";
const bodyFont = "'Atkinson Hyperlegible Next', system-ui, -apple-system, 'Segoe UI', sans-serif";

const heading = (fontSize: string, lineHeight: number) => ({
    fontFamily: headingFont,
    fontWeight: 600,
    fontSize,
    lineHeight,
    letterSpacing: "0.005em",
});

/** The thread-coloured focus ring, shown for keyboard focus only (:focus-visible). */
const focusRing = {
    outline: `2px solid ${atelier.thread}`,
    outlineOffset: 2,
};

export const theme = createTheme({
    // Emits the palette as CSS custom properties (--mui-palette-*): plain CSS (the stitched label) can use them.
    cssVariables: true,
    palette: {
        primary: {main: atelier.ink, contrastText: atelier.surface},
        secondary: {main: atelier.thread, contrastText: atelier.surface},
        success: {main: atelier.success},
        error: {main: atelier.error},
        background: {default: atelier.paper, paper: atelier.surface},
        text: {primary: atelier.ink, secondary: atelier.muted},
        divider: atelier.line,
    },
    shape: {borderRadius: 6},
    typography: {
        fontFamily: bodyFont,
        // Scale 1.25: 13 / 15 / 18 / 22 / 28
        fontSize: 15,
        htmlFontSize: 16,
        h1: heading("1.75rem", 1.15),       // 28
        h2: heading("1.375rem", 1.2),       // 22
        h3: heading("1.125rem", 1.25),      // 18
        h4: heading("1.125rem", 1.25),
        h5: heading("1.125rem", 1.25),
        h6: heading("1.125rem", 1.25),
        subtitle1: {fontSize: "1.125rem", lineHeight: 1.4},
        subtitle2: {fontSize: "0.9375rem", fontWeight: 700, lineHeight: 1.4},
        body1: {fontSize: "0.9375rem", lineHeight: 1.5},     // 15
        body2: {fontSize: "0.8125rem", lineHeight: 1.45},    // 13
        caption: {fontSize: "0.8125rem", lineHeight: 1.4},
        button: {fontSize: "0.9375rem", fontWeight: 600, textTransform: "none", letterSpacing: 0},
        overline: {fontSize: "0.8125rem", textTransform: "none", letterSpacing: 0, fontWeight: 600},
    },
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                body: {
                    WebkitFontSmoothing: "antialiased",
                    MozOsxFontSmoothing: "grayscale",
                },
                ":focus-visible": focusRing,
                "@media (prefers-reduced-motion: reduce)": {
                    "*, *::before, *::after": {
                        animationDuration: "0.01ms !important",
                        animationIterationCount: "1 !important",
                        transitionDuration: "0.01ms !important",
                        scrollBehavior: "auto !important",
                    },
                },
            },
        },
        MuiButtonBase: {
            styleOverrides: {
                // ButtonBase shows keyboard focus with the .Mui-focusVisible class, not with :focus-visible.
                root: {"&.Mui-focusVisible": focusRing},
            },
        },
        MuiButton: {
            defaultProps: {disableElevation: true},
            styleOverrides: {
                root: {borderRadius: 8, paddingInline: 16},
                sizeLarge: {minHeight: 48},
            },
        },
        MuiPaper: {
            defaultProps: {variant: "outlined"},
            styleOverrides: {rounded: {borderRadius: 12}},
        },
        MuiTextField: {
            defaultProps: {variant: "outlined"},
        },
        MuiOutlinedInput: {
            styleOverrides: {
                root: {
                    backgroundColor: atelier.surface,
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {borderColor: atelier.ink},
                },
            },
        },
        MuiAppBar: {
            defaultProps: {elevation: 0, color: "inherit"},
        },
        MuiChip: {
            styleOverrides: {root: {fontWeight: 600}},
        },
        MuiDialog: {
            styleOverrides: {paper: {borderRadius: 12}},
        },
        MuiTableCell: {
            styleOverrides: {
                head: {fontWeight: 700, color: atelier.muted, backgroundColor: atelier.surface},
            },
        },
        MuiTooltip: {
            styleOverrides: {tooltip: {backgroundColor: atelier.ink, fontSize: "0.8125rem"}},
        },
    },
});
