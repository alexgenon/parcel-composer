import {useMemo, useState} from "react";
import {Alert, Box, Button, InputAdornment, Skeleton, Stack, TextField} from "@mui/material";
import {ContactsOutlined, Search, UploadFileOutlined} from "@mui/icons-material";
import type {Address} from "../Address/Address";
import {useDeleteAddressMutation, useGetAllAddressesQuery} from "../Address/AddressApi";
import {fullName, plural} from "../Address/addressFormat";
import {searchAddresses} from "../Address/addressSearch";
import ConfirmRemovalDialog from "../Address/ConfirmRemovalDialog";
import EmptyState from "../ui/EmptyState";
import PageHeader from "../ui/PageHeader";
import {useToast} from "../ui/Toast";
import AddressList from "./AddressList";
import AddressLoader from "./AddressLoader";

const EMPTY_BOOK: Address[] = [];

function AddressBook() {
    const notify = useToast();
    const {data: addresses = EMPTY_BOOK, isLoading, isError, refetch} = useGetAllAddressesQuery();
    const [deleteAddress] = useDeleteAddressMutation();
    const [query, setQuery] = useState("");
    const [importOpen, setImportOpen] = useState(false);
    const [addressToRemove, setAddressToRemove] = useState<Address | undefined>(undefined);

    const visible = useMemo(
        () => (query.trim() ? searchAddresses(addresses, query, 1) : addresses),
        [addresses, query]);

    const confirmRemoval = async (address: Address) => {
        setAddressToRemove(undefined);
        try {
            await deleteAddress(address.businessId).unwrap();
            notify(`Adresse de ${fullName(address)} supprimée du carnet`);
        } catch {
            notify("La suppression a échoué. Réessayez.", "error");
        }
    };

    return (
        <>
            <PageHeader title="Carnet d'adresses"
                        meta={isLoading || isError ? undefined : plural(addresses.length, "adresse")}
                        actions={<Button variant="outlined" startIcon={<UploadFileOutlined/>}
                                         onClick={() => setImportOpen(true)}>Importer un fichier</Button>}/>
            {isError
                ? <Alert severity="error" action={<Button color="inherit" onClick={refetch}>Réessayer</Button>}>
                    Le carnet d'adresses n'a pas pu être chargé.
                </Alert>
                : <>
                    <TextField
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder="Chercher un nom, une rue, une localité…"
                        aria-label="Chercher dans le carnet"
                        type="search"
                        size="small"
                        sx={{width: "100%", maxWidth: 420, mb: 2}}
                        slotProps={{input: {startAdornment: <InputAdornment position="start"><Search/></InputAdornment>}}}
                    />
                    {isLoading
                        ? <Stack spacing={1} aria-busy="true" aria-label="Chargement du carnet">
                            {Array.from({length: 6}, (_, i) => <Skeleton key={i} variant="rounded" height={44}/>)}
                        </Stack>
                        : addresses.length === 0
                            ? <EmptyState icon={<ContactsOutlined/>} title="Le carnet est vide">
                                Importez un fichier, ou ajoutez des adresses depuis « Préparer ».
                            </EmptyState>
                            : visible.length === 0
                                ? <EmptyState icon={<Search/>} title="Aucune adresse ne correspond">
                                    Essayez un autre nom ou une autre localité.
                                </EmptyState>
                                : <Box><AddressList addresses={visible} onDelete={setAddressToRemove}/></Box>}
                </>}
            <AddressLoader open={importOpen} onClose={() => setImportOpen(false)}/>
            <ConfirmRemovalDialog address={addressToRemove}
                                  onCancel={() => setAddressToRemove(undefined)}
                                  onConfirm={confirmRemoval}/>
        </>
    );
}

export default AddressBook;
