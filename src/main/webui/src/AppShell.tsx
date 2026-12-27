import {type MouseEvent, useState} from "react";
import {NavLink, Outlet, useLocation} from "react-router";
import {
    AppBar,
    BottomNavigation,
    BottomNavigationAction,
    Box,
    Button,
    Divider,
    ListItemIcon,
    Menu,
    MenuItem,
    Paper,
    Toolbar,
    Typography,
    useMediaQuery,
} from "@mui/material";
import {useTheme} from "@mui/material/styles";
import {AccountCircleOutlined, ExpandMore, Logout} from "@mui/icons-material";
import logo from "./assets/atelier-818-logo-header.png";
import {screens} from "./screens";
import {useGetMeQuery} from "./User/UserApi";
import {BOTTOM_NAV_HEIGHT} from "./ui/layout";


function isActive(path: string, pathname: string) {
    return path === "/" ? pathname === "/" : pathname.startsWith(path);
}

function UserMenu() {
    const {data: me} = useGetMeQuery();
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const name = me?.givenName ?? me?.name ?? "Compte";
    return (
        <>
            <Button
                color="inherit"
                onClick={(e: MouseEvent<HTMLElement>) => setAnchor(e.currentTarget)}
                endIcon={<ExpandMore/>}
                aria-haspopup="menu"
                aria-expanded={anchor ? "true" : undefined}
                aria-controls={anchor ? "user-menu" : undefined}
                sx={{fontWeight: 600, minWidth: 0}}
            >
                <Box component="span" sx={{maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"}}>
                    {name}
                </Box>
            </Button>
            <Menu id="user-menu" anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}
                  anchorOrigin={{vertical: "bottom", horizontal: "right"}}
                  transformOrigin={{vertical: "top", horizontal: "right"}}>
                {me?.email && (
                    <Box sx={{px: 2, py: 1, display: "flex", gap: 1, alignItems: "center", color: "text.secondary"}}>
                        <AccountCircleOutlined fontSize="small"/>
                        <Typography variant="body2">{me.email}</Typography>
                    </Box>
                )}
                {me?.email && <Divider/>}
                {/* A real navigation (not fetch): the backend ends the OIDC session and redirects. */}
                <MenuItem component="a" href="/api/logout">
                    <ListItemIcon><Logout fontSize="small"/></ListItemIcon>
                    Se déconnecter
                </MenuItem>
            </Menu>
        </>
    );
}

function TopNav() {
    return (
        <Box component="nav" aria-label="Navigation principale" sx={{display: "flex", alignSelf: "stretch", ml: 4, gap: 0.5}}>
            {screens.map(screen => (
                <Box key={screen.path}
                     component={NavLink}
                     to={screen.path}
                     end={screen.path === "/"}
                     sx={{
                         display: "flex", alignItems: "center", px: 1.5,
                         color: "text.secondary", textDecoration: "none", fontWeight: 600,
                         borderBottom: "3px solid transparent", borderTop: "3px solid transparent",
                         transition: "color 120ms, border-color 120ms",
                         "&:hover": {color: "text.primary"},
                         // NavLink sets .active and aria-current="page" on the current route.
                         "&.active": {color: "text.primary", borderBottomColor: "secondary.main"},
                     }}>
                    {screen.name}
                </Box>
            ))}
        </Box>
    );
}

function BottomNav() {
    const {pathname} = useLocation();
    const current = screens.find(screen => isActive(screen.path, pathname))?.path ?? false;
    return (
        <Paper square variant="outlined" component="nav" aria-label="Navigation principale"
               sx={{position: "fixed", bottom: 0, left: 0, right: 0, zIndex: "appBar", borderWidth: "1px 0 0 0",
                   pb: "env(safe-area-inset-bottom)"}}>
            <BottomNavigation value={current} showLabels sx={{height: BOTTOM_NAV_HEIGHT}}>
                {screens.map(screen => (
                    <BottomNavigationAction key={screen.path} value={screen.path} label={screen.name} icon={screen.icon}
                                            component={NavLink} to={screen.path}
                                            sx={{"&.Mui-selected": {color: "text.primary"},
                                                "&.Mui-selected .MuiSvgIcon-root": {color: "secondary.main"}}}/>
                ))}
            </BottomNavigation>
        </Paper>
    );
}

function AppShell() {
    const theme = useTheme();
    const compact = useMediaQuery(theme.breakpoints.down("md"));
    return (
        <Box sx={{minHeight: "100dvh", bgcolor: "background.default"}}>
            <AppBar position="sticky" sx={{bgcolor: "background.paper", borderBottom: 1, borderColor: "divider"}}>
                <Toolbar sx={{gap: 1.5, minHeight: {xs: 56, md: 64}}}>
                    <Box component={NavLink} to="/" aria-label="Atelier 818 · Parcel Composer, accueil"
                         sx={{display: "flex", alignItems: "center", gap: 1.5, textDecoration: "none", color: "inherit"}}>
                        <Box component="img" src={logo} alt="Atelier 818" sx={{height: 28, width: "auto", display: "block"}}/>
                        <Typography component="span" sx={{color: "text.secondary", fontWeight: 600, whiteSpace: "nowrap",
                            borderLeft: 1, borderColor: "divider", pl: 1.5}}>
                            Parcel Composer
                        </Typography>
                    </Box>
                    {!compact && <TopNav/>}
                    <Box sx={{flexGrow: 1}}/>
                    <UserMenu/>
                </Toolbar>
            </AppBar>
            <Box component="main"
                 sx={{maxWidth: 1240, mx: "auto", px: {xs: 2, sm: 3, md: 4}, pt: {xs: 2.5, md: 4},
                     pb: {xs: `${BOTTOM_NAV_HEIGHT + 88}px`, md: 6}}}>
                <Outlet/>
            </Box>
            {compact && <BottomNav/>}
        </Box>
    );
}

export default AppShell;
