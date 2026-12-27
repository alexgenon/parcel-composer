/** Height of the phone's bottom navigation: the basket bar and the page padding leave room for it. */
export const BOTTOM_NAV_HEIGHT = 64;

/** Hidden on screen, still read by screen readers. */
export const visuallyHidden = {
    border: 0, clip: "rect(0 0 0 0)", height: "1px", width: "1px", margin: "-1px",
    overflow: "hidden", padding: 0, position: "absolute", whiteSpace: "nowrap",
} as const;
