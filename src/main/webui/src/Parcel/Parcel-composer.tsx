import {type KeyboardEvent, useMemo, useState} from "react";
import {Alert, Box, Button, Paper, Skeleton, TextField, Typography, useMediaQuery} from "@mui/material";
import {useTheme} from "@mui/material/styles";
import {AutoFixHigh, PersonSearchOutlined} from "@mui/icons-material";
import {type Address, AddressBuilder} from "../Address/Address";
import {AddressEditor} from "../Address/AddressEditor";
import ConfirmRemovalDialog from "../Address/ConfirmRemovalDialog";
import {fullName, plural} from "../Address/addressFormat";
import {searchAddresses} from "../Address/addressSearch";
import {useAddNewAddressMutation, useDeleteAddressMutation, useGetAllAddressesQuery} from "../Address/AddressApi";
import {useGetSenderHeaderQuery} from "../Adapters/BpostApi";
import {ToBpostCSV} from "../Adapters/ToBpostCSV";
import {useAppDispatch, useAppSelector} from "../app/hook";
import EmptyState from "../ui/EmptyState";
import {useToast} from "../ui/Toast";
import {BasketBar, BasketPanel} from "./Basket";
import {exportFileName} from "./exportFileName";
import {
    addParcel,
    removeParcel,
    resetBasket,
    selectBasketAddresses,
    selectCountsByBusinessId,
    selectParcels
} from "./ParcelBasketSlice";
import SearchResults from "./SearchResults";

const EMPTY_BOOK: Address[] = [];

/** ⌘ on Apple platforms, Ctrl elsewhere: only used for the hint, the handler accepts both. */
const shortcutLabel = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ + Entrée" : "Ctrl + Entrée";

function ParcelComposer() {
    const theme = useTheme();
    const compact = useMediaQuery(theme.breakpoints.down("md"));
    const notify = useToast();
    const dispatch = useAppDispatch();

    const [input, setInput] = useState("");
    const [newAddress, setNewAddress] = useState<AddressBuilder | undefined>(undefined);
    const [addressToRemove, setAddressToRemove] = useState<Address | undefined>(undefined);

    const parcels = useAppSelector(selectParcels);
    const basketAddresses = useAppSelector(selectBasketAddresses);
    const countsInBatch = useAppSelector(selectCountsByBusinessId);
    const {data: addressBook = EMPTY_BOOK, isLoading: bookLoading, isError: bookError, refetch} = useGetAllAddressesQuery();
    const [addNewAddress, {isLoading: saving}] = useAddNewAddressMutation();
    const [deleteAddress] = useDeleteAddressMutation();
    const {data: senderHeader} = useGetSenderHeaderQuery();

    // Derived, not stored: after a deletion the refetched book updates the results by itself.
    const candidates = useMemo(() => searchAddresses(addressBook, input), [addressBook, input]);

    const onInputChange = (value: string) => {
        setInput(value);
        setNewAddress(undefined);
    };

    const readAddress = () => {
        if (input.trim()) {
            setNewAddress(AddressBuilder.fromString(input));
        }
    };

    // Enter is left alone (it inserts a new line in the textarea). Only Ctrl/⌘ + Enter is a shortcut.
    const onInputKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            readAddress();
        }
    };

    const addToBatch = (address: Address) => {
        dispatch(addParcel(address));
        onInputChange("");
        notify(`Colis ajouté pour ${fullName(address)}`);
    };

    const saveAndAdd = async (builder: AddressBuilder) => {
        const address = builder.build();
        try {
            await addNewAddress(address).unwrap();
            addToBatch(address);
        } catch {
            notify("L'adresse n'a pas pu être enregistrée. Réessayez.", "error");
        }
    };

    const confirmRemoval = async (address: Address) => {
        setAddressToRemove(undefined);
        try {
            await deleteAddress(address.businessId).unwrap();
            notify(`Adresse de ${fullName(address)} supprimée du carnet`);
        } catch {
            notify("La suppression a échoué. Réessayez.", "error");
        }
    };

    const download = () => {
        if (!senderHeader) {
            // Without the sender columns Bpost rejects the whole file: better no file than a wrong one.
            notify("L'expéditeur n'a pas pu être chargé : le CSV n'a pas été créé. Rechargez la page.", "error");
            return;
        }
        const count = basketAddresses.length;
        initiateDownload(ToBpostCSV.exportToBPostCSV(basketAddresses, senderHeader), exportFileName());
        dispatch(resetBasket());
        notify(`CSV téléchargé : ${plural(count, "colis", "colis")}`);
    };

    const basketProps = {
        parcels,
        onRemove: (parcelId: string) => dispatch(removeParcel(parcelId)),
        onDownload: download,
    };

    return (
        <Box sx={{
            display: "grid",
            gridTemplateColumns: {xs: "minmax(0, 1fr)", md: "minmax(0, 1fr) 340px", lg: "minmax(0, 760px) 360px"},
            gap: {xs: 3, md: 4, lg: 6},
            alignItems: "start",
        }}>
            <Box component="section" aria-labelledby="composer-title">
                <Typography variant="h1" id="composer-title" sx={{mb: 2}}>Ajouter un destinataire</Typography>
                <Paper sx={{p: {xs: 2, sm: 2.5}}}>
                    <TextField
                        multiline
                        minRows={4}
                        maxRows={10}
                        fullWidth
                        autoFocus={!compact}
                        value={input}
                        onChange={e => onInputChange(e.target.value)}
                        onKeyDown={onInputKeyDown}
                        label="Nom ou adresse complète"
                        placeholder={"Marie Dupont\nRue Haute 12\n1000 Bruxelles"}
                        slotProps={{htmlInput: {spellCheck: false, "aria-describedby": "composer-hint"}}}
                    />
                    <Box sx={{display: "flex", alignItems: "center", gap: 2, mt: 1.5, flexWrap: "wrap"}}>
                        <Button variant="outlined" size="large" startIcon={<AutoFixHigh/>}
                                onClick={readAddress} disabled={!input.trim()}>
                            Lire l'adresse
                        </Button>
                        <Typography id="composer-hint" variant="body2" sx={{color: "text.secondary"}}>
                            {compact ? "Tapez un nom ou collez une adresse." :
                                <>Tapez un nom pour chercher dans le carnet, ou collez une adresse. <Box component="kbd"
                                    sx={{fontFamily: "inherit", fontWeight: 700, border: 1, borderColor: "divider",
                                        borderRadius: 1, px: 0.75, py: 0.125, bgcolor: "background.default"}}>{shortcutLabel}</Box> lit l'adresse.</>}
                        </Typography>
                    </Box>
                </Paper>

                <Box sx={{mt: 3}} aria-live="polite">
                    {newAddress
                        ? <>
                            <Typography variant="h2" sx={{mb: 1.5}}>Vérifier l'adresse</Typography>
                            <Paper sx={{p: {xs: 2, sm: 2.5}}}>
                                <AddressEditor key={newAddress.originalString}
                                               address={newAddress}
                                               saveLabel="Enregistrer et ajouter"
                                               saving={saving}
                                               onSave={saveAndAdd}
                                               onCancel={() => setNewAddress(undefined)}/>
                            </Paper>
                        </>
                        : <Results input={input} candidates={candidates} countsInBatch={countsInBatch}
                                   bookLoading={bookLoading} bookError={bookError} retry={refetch}
                                   onAdd={addToBatch} onDelete={setAddressToRemove}/>}
                </Box>
            </Box>

            {compact ? <BasketBar {...basketProps}/> : <BasketPanel {...basketProps}/>}

            <ConfirmRemovalDialog address={addressToRemove}
                                  onCancel={() => setAddressToRemove(undefined)}
                                  onConfirm={confirmRemoval}/>
        </Box>
    );
}

interface ResultsProps {
    input: string
    candidates: Address[]
    countsInBatch: ReadonlyMap<string, number>
    bookLoading: boolean
    bookError: boolean
    retry: () => void
    onAdd: (address: Address) => void
    onDelete: (address: Address) => void
}

function Results({input, candidates, countsInBatch, bookLoading, bookError, retry, onAdd, onDelete}: ResultsProps) {
    if (bookError) {
        return <Alert severity="error" action={<Button color="inherit" onClick={retry}>Réessayer</Button>}>
            Le carnet d'adresses n'a pas pu être chargé. Vous pouvez quand même coller une adresse.
        </Alert>;
    }
    if (input.trim().length < 2) {
        return null;
    }
    if (bookLoading) {
        return <Skeleton variant="rounded" height={120}/>;
    }
    if (candidates.length === 0) {
        return <EmptyState icon={<PersonSearchOutlined/>} title="Aucune adresse ne correspond dans le carnet">
            Collez l'adresse complète, puis « Lire l'adresse ».
        </EmptyState>;
    }
    return <>
        <Typography variant="h2" sx={{mb: 1.5}}>
            Dans le carnet <Typography component="span" sx={{color: "text.secondary", fontFamily: "body1.fontFamily"}}>
            · {plural(candidates.length, "résultat")}</Typography>
        </Typography>
        <SearchResults candidateAddresses={candidates} countsInBatch={countsInBatch}
                       addressClicked={onAdd} removeAddress={onDelete}/>
    </>;
}

export default ParcelComposer

function initiateDownload(exportBlob: Blob, fileName: string) {
    const fileURL = URL.createObjectURL(exportBlob);
    const link = document.createElement('a');
    link.href = fileURL;
    link.download = fileName;
    link.click();
    link.remove();
    // Revoked on the next tick: some browsers start reading the blob only after click() returns.
    setTimeout(() => URL.revokeObjectURL(fileURL), 0);
}
