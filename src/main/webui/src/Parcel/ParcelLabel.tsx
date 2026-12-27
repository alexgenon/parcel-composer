import {Box, IconButton, Tooltip, Typography} from "@mui/material";
import {Close} from "@mui/icons-material";
import type {Address} from "../Address/Address";
import {cityLine, fullName, streetLine} from "../Address/addressFormat";

interface ParcelLabelProps {
    address: Address
    onRemove: () => void
}

/**
 * A parcel of the batch, drawn as a sewn-on shipping label: white card, dashed raspberry "stitch" inset
 * a few pixels from the edge. The stitch is a pseudo-element so it does not change the layout box.
 */
function ParcelLabel({address, onRemove}: ParcelLabelProps) {
    const name = fullName(address);
    return (
        <Box component="li" sx={{
            listStyle: "none",
            position: "relative",
            bgcolor: "background.paper",
            border: 1,
            borderColor: "divider",
            borderRadius: "6px",
            py: 1.5, pl: 2, pr: 6,
            "&::after": {
                content: '""',
                position: "absolute",
                inset: 4,
                border: "1.5px dashed",
                borderColor: "secondary.main",
                borderRadius: "3px",
                opacity: 0.75,
                pointerEvents: "none",
            },
        }}>
            <Typography sx={{fontWeight: 700, lineHeight: 1.3}}>{name}</Typography>
            <Typography variant="body2" sx={{color: "text.secondary"}}>{streetLine(address)}</Typography>
            <Typography variant="body2" sx={{color: "text.secondary"}}>{cityLine(address)}</Typography>
            <Tooltip title="Retirer de l'envoi">
                <IconButton aria-label={`Retirer ${name} de l'envoi`} onClick={onRemove} size="small"
                            sx={{position: "absolute", top: 8, right: 8, zIndex: 1}}>
                    <Close fontSize="small"/>
                </IconButton>
            </Tooltip>
        </Box>
    );
}

export default ParcelLabel;
