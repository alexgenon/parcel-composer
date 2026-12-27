import {Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle} from "@mui/material";
import type {Address} from "./Address";
import {fullName} from "./addressFormat";

interface ConfirmRemovalDialogProps {
    address: Address | undefined
    onCancel: () => void
    onConfirm: (address: Address) => void
}

function ConfirmRemovalDialog({address, onCancel, onConfirm}: ConfirmRemovalDialogProps) {
    return (
        <Dialog open={address !== undefined}
                onClose={onCancel}
                aria-labelledby="confirm-address-removal-title"
                aria-describedby="confirm-address-removal-text"
        >
            <DialogTitle id="confirm-address-removal-title">
                Supprimer {address ? fullName(address) : ""} du carnet ?
            </DialogTitle>
            <DialogContent>
                <DialogContentText id="confirm-address-removal-text">
                    L'adresse sera effacée du carnet d'adresses. Les colis déjà dans l'envoi du jour ne changent pas.
                </DialogContentText>
            </DialogContent>
            <DialogActions sx={{px: 3, pb: 2}}>
                <Button onClick={onCancel} autoFocus>Annuler</Button>
                <Button variant="contained" color="error" onClick={() => address && onConfirm(address)}>
                    Supprimer
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default ConfirmRemovalDialog;
