import {type ChangeEvent, type FormEvent, type ReactNode, useState} from "react";
import {
    Alert,
    Box,
    Button,
    Checkbox,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    Radio,
    RadioGroup,
    Typography,
} from "@mui/material";
import {AttachFile, WarningAmberOutlined} from "@mui/icons-material";
import {type LoadingResult, useLoadAddressesMutation} from "./AddressLoaderApi";
import type {components} from "../app/api-types";
import {plural} from "../Address/addressFormat";
import {useToast} from "../ui/Toast";

type LoadingStrategy = components["schemas"]["LoadingStrategy"];

interface StrategyCardProps {
    value: LoadingStrategy
    selected: boolean
    title: string
    children: ReactNode
}

/** A radio button laid out as a card: the whole card is the <label>, so it is all clickable. */
function StrategyCard({value, selected, title, children}: StrategyCardProps) {
    return (
        <Box component="label" sx={{
            display: "flex", gap: 1, alignItems: "flex-start", p: 1.5, pr: 2, cursor: "pointer", flex: 1,
            border: selected ? 2 : 1, borderColor: selected ? "primary.main" : "divider", borderRadius: 2,
            m: selected ? 0 : "1px", // keeps the size steady when the border thickens
            bgcolor: "background.paper",
        }}>
            <Radio value={value} sx={{mt: -0.5}}/>
            <Box>
                <Typography sx={{fontWeight: 700}}>{title}</Typography>
                <Typography variant="body2" component="div" sx={{color: "text.secondary"}}>{children}</Typography>
            </Box>
        </Box>
    );
}

interface AddressLoaderProps {
    open: boolean
    onClose: () => void
}

function AddressLoader({open, onClose}: AddressLoaderProps) {
    const notify = useToast();
    const [strategy, setStrategy] = useState<LoadingStrategy>("MERGE");
    const [legacyFormat, setLegacyFormat] = useState(true);
    const [file, setFile] = useState<File | undefined>(undefined);
    const [result, setResult] = useState<LoadingResult | undefined>(undefined);
    const [failed, setFailed] = useState(false);
    const [loadAddresses, {isLoading}] = useLoadAddressesMutation();

    const close = () => {
        setFile(undefined);
        setResult(undefined);
        setFailed(false);
        onClose();
    };

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        if (!file) return;
        const form = new FormData();
        form.append("file", file);
        form.append("loading_strategy", strategy);
        form.append("legacy_format", legacyFormat ? "true" : "false");
        setFailed(false);
        try {
            const loaded = await loadAddresses(form).unwrap();
            const added = plural(loaded.addressesAdded.length, "adresse importée", "adresses importées");
            if (loaded.errors.length > 0) {
                // Keep the dialog open so the rejected lines stay readable.
                setResult(loaded);
                notify(`${added}, ${plural(loaded.errors.length, "ligne refusée", "lignes refusées")}`, "warning");
            } else {
                notify(added);
                close();
            }
        } catch {
            setFailed(true);
        }
    };

    return (
        <Dialog open={open} onClose={close} fullWidth maxWidth="sm" aria-labelledby="import-title"
                slotProps={{paper: {component: "form", onSubmit: submit}}}>
            <DialogTitle id="import-title" sx={{fontFamily: "h2.fontFamily", fontSize: "h2.fontSize", fontWeight: 600}}>
                Importer un fichier d'adresses
            </DialogTitle>
            <DialogContent>
                <RadioGroup value={strategy} onChange={(e: ChangeEvent<HTMLInputElement>) => setStrategy(e.target.value as LoadingStrategy)}
                            aria-label="Méthode d'import"
                            sx={{display: "flex", flexDirection: {xs: "column", sm: "row"}, gap: 1.5, mt: 0.5}}>
                    <StrategyCard value="MERGE" selected={strategy === "MERGE"} title="Ajouter au carnet">
                        Les adresses du fichier s'ajoutent à celles du carnet.
                    </StrategyCard>
                    <StrategyCard value="TRUNCATE_AND_LOAD" selected={strategy === "TRUNCATE_AND_LOAD"} title="Remplacer tout le carnet">
                        Le carnet actuel est effacé, puis remplacé par le fichier.
                    </StrategyCard>
                </RadioGroup>
                {strategy === "TRUNCATE_AND_LOAD" &&
                    <Alert severity="warning" icon={<WarningAmberOutlined/>} sx={{mt: 1.5}}>
                        Toutes les adresses actuelles du carnet seront supprimées.
                    </Alert>}

                <Box sx={{display: "flex", alignItems: "center", gap: 1.5, mt: 2.5, flexWrap: "wrap"}}>
                    <Button component="label" variant="outlined" startIcon={<AttachFile/>}>
                        Choisir un fichier
                        <input type="file" hidden onChange={e => { setFile(e.target.files?.[0]); setResult(undefined); }}/>
                    </Button>
                    <Typography variant="body1" sx={{color: file ? "text.primary" : "text.secondary", wordBreak: "break-all"}}>
                        {file ? file.name : "Aucun fichier choisi"}
                    </Typography>
                </Box>
                <FormControlLabel sx={{mt: 1.5}}
                                  control={<Checkbox checked={legacyFormat} onChange={e => setLegacyFormat(e.target.checked)}/>}
                                  label="Ancien format de fichier"/>

                {failed && <Alert severity="error" sx={{mt: 2}}>L'import a échoué. Vérifiez le fichier et le format, puis réessayez.</Alert>}
                {result && result.errors.length > 0 &&
                    <Alert severity="warning" sx={{mt: 2}}>
                        <Typography sx={{fontWeight: 700}}>
                            {plural(result.addressesAdded.length, "adresse importée", "adresses importées")}, {plural(result.errors.length, "ligne refusée", "lignes refusées")} :
                        </Typography>
                        <Box component="ul" sx={{m: 0, pl: 2.5, maxHeight: 160, overflowY: "auto"}}>
                            {result.errors.map((error, i) => <li key={i}>{error}</li>)}
                        </Box>
                    </Alert>}
            </DialogContent>
            <DialogActions sx={{px: 3, pb: 2}}>
                <Button onClick={close}>{result ? "Fermer" : "Annuler"}</Button>
                <Button type="submit" variant="contained" disabled={!file || isLoading}
                        color={strategy === "TRUNCATE_AND_LOAD" ? "error" : "primary"}>
                    {isLoading ? "Import…" : strategy === "TRUNCATE_AND_LOAD" ? "Remplacer le carnet" : "Importer"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default AddressLoader;
