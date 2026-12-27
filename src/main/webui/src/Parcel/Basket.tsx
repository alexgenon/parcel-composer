import {useState} from "react";
import {Box, Button, Paper, SwipeableDrawer, Typography} from "@mui/material";
import {Download, Inventory2Outlined, KeyboardArrowUp} from "@mui/icons-material";
import type {Parcel} from "./ParcelBasketSlice";
import ParcelLabel from "./ParcelLabel";
import EmptyState from "../ui/EmptyState";
import {plural} from "../Address/addressFormat";
import {BOTTOM_NAV_HEIGHT} from "../ui/layout";

export interface BasketProps {
    parcels: Parcel[];
    onRemove: (parcelId: string) => void;
    onDownload: () => void;
}

const colis = (n: number) => plural(n, "colis", "colis");

function BasketContent({parcels, onRemove, onDownload, maxListHeight}: BasketProps & { maxListHeight: string }) {
    return (
        <>
            <Box sx={{display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 2, px: 2.5, pt: 2.5, pb: 1.5}}>
                <Typography variant="h2" id="basket-title">Envoi du jour</Typography>
                <Typography sx={{fontWeight: 700, color: parcels.length ? "secondary.main" : "text.secondary"}}
                            aria-live="polite">
                    {colis(parcels.length)}
                </Typography>
            </Box>
            <Box sx={{px: 2.5, overflowY: "auto", maxHeight: maxListHeight, flex: "1 1 auto"}}>
                {parcels.length === 0
                    ? <EmptyState icon={<Inventory2Outlined/>} title="Aucun colis pour l'instant">
                        Ajoutez un destinataire depuis le carnet ou collez une adresse.
                    </EmptyState>
                    : <Box component="ul" aria-labelledby="basket-title"
                           sx={{m: 0, p: 0, display: "flex", flexDirection: "column", gap: 1}}>
                        {parcels.map(parcel => (
                            <ParcelLabel key={parcel.parcelId} address={parcel.address}
                                         onRemove={() => onRemove(parcel.parcelId)}/>
                        ))}
                    </Box>}
            </Box>
            <Box sx={{p: 2.5, pt: 2, borderTop: 1, borderColor: "divider", mt: 2}}>
                <Button variant="contained" size="large" fullWidth startIcon={<Download/>}
                        disabled={parcels.length === 0} onClick={onDownload}>
                    Télécharger le CSV
                </Button>
            </Box>
        </>
    );
}

/** Desktop: a sticky side panel; the download button stays in view however long the batch is. */
export function BasketPanel(props: BasketProps) {
    return (
        <Paper component="aside" aria-label="Envoi du jour"
               sx={{position: "sticky", top: 88, display: "flex", flexDirection: "column", maxHeight: "calc(100dvh - 112px)"}}>
            <BasketContent {...props} maxListHeight="none"/>
        </Paper>
    );
}

/** Phone and tablet: a bar above the bottom navigation, which opens the batch in a bottom sheet. */
export function BasketBar(props: BasketProps) {
    const [open, setOpen] = useState(false);
    const count = props.parcels.length;
    return (
        <>
            <Paper square sx={{position: "fixed", left: 0, right: 0, bottom: `calc(${BOTTOM_NAV_HEIGHT}px + env(safe-area-inset-bottom))`,
                zIndex: "appBar", borderWidth: "1px 0 0 0", px: 2, py: 1, display: "flex", alignItems: "center", gap: 1}}>
                <Button color="inherit" onClick={() => setOpen(true)} endIcon={<KeyboardArrowUp/>}
                        aria-haspopup="dialog" sx={{fontWeight: 700, mr: "auto"}}>
                    <Box component="span" sx={{color: count ? "secondary.main" : "text.secondary"}}>{colis(count)}</Box>
                </Button>
                <Button variant="contained" startIcon={<Download/>} disabled={count === 0} onClick={props.onDownload}>
                    Télécharger
                </Button>
            </Paper>
            <SwipeableDrawer anchor="bottom" open={open} onOpen={() => setOpen(true)} onClose={() => setOpen(false)}
                             disableSwipeToOpen
                             slotProps={{paper: {sx: {borderRadius: "12px 12px 0 0", maxHeight: "85dvh"}}}}>
                <Box sx={{width: 36, height: 4, borderRadius: 2, bgcolor: "divider", mx: "auto", mt: 1}}/>
                <BasketContent {...props} maxListHeight="55dvh"
                               onDownload={() => { props.onDownload(); setOpen(false); }}/>
            </SwipeableDrawer>
        </>
    );
}
