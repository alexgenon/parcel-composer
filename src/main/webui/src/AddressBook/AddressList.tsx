import {useMemo, useState} from "react";
import {
    Box,
    IconButton,
    List,
    ListItem,
    ListItemText,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TableSortLabel,
    Tooltip,
    useMediaQuery,
} from "@mui/material";
import {useTheme} from "@mui/material/styles";
import {DeleteOutlined} from "@mui/icons-material";
import type {Address} from "../Address/Address";
import {cityLine, fullName, streetLine} from "../Address/addressFormat";
import {visuallyHidden} from "../ui/layout";

interface AddressListProps {
    addresses: Address[]
    onDelete: (address: Address) => void
}

type SortKey = "name" | "address" | "city";
type Direction = "asc" | "desc";

// Intl.Collator compares like a French reader would: "Élise" sorts with "E", numbers inside strings sort numerically.
const collator = new Intl.Collator("fr", {sensitivity: "base", numeric: true});

const sortValue: Record<SortKey, (a: Address) => string> = {
    name: a => `${a.lastName} ${a.firstName}`,
    address: a => streetLine(a),
    city: a => `${a.postcode} ${a.city}`,
};

function DeleteButton({address, onDelete}: { address: Address, onDelete: (a: Address) => void }) {
    return (
        <Tooltip title="Supprimer du carnet">
            <IconButton aria-label={`Supprimer ${fullName(address)} du carnet`} onClick={() => onDelete(address)} size="small">
                <DeleteOutlined fontSize="small"/>
            </IconButton>
        </Tooltip>
    );
}

function AddressList({addresses, onDelete}: AddressListProps) {
    const theme = useTheme();
    const phone = useMediaQuery(theme.breakpoints.down("sm"));
    const [sortKey, setSortKey] = useState<SortKey>("name");
    const [direction, setDirection] = useState<Direction>("asc");

    const sorted = useMemo(() => {
        const sign = direction === "asc" ? 1 : -1;
        return [...addresses].sort((a, b) => sign * collator.compare(sortValue[sortKey](a), sortValue[sortKey](b)));
    }, [addresses, sortKey, direction]);

    const sortBy = (key: SortKey) => {
        setDirection(key === sortKey && direction === "asc" ? "desc" : "asc");
        setSortKey(key);
    };

    if (phone) {
        return (
            <Paper component={List} disablePadding aria-label="Adresses du carnet">
                {sorted.map((address, index) => (
                    <ListItem key={address.businessId} divider={index < sorted.length - 1}
                              secondaryAction={<DeleteButton address={address} onDelete={onDelete}/>}>
                        <ListItemText primary={fullName(address)}
                                      secondary={<>{streetLine(address)}<br/>{cityLine(address)}</>}
                                      slotProps={{primary: {sx: {fontWeight: 700}}}}/>
                    </ListItem>
                ))}
            </Paper>
        );
    }

    const header = (key: SortKey, label: string) => (
        <TableCell sortDirection={sortKey === key ? direction : false}>
            <TableSortLabel active={sortKey === key} direction={sortKey === key ? direction : "asc"}
                            onClick={() => sortBy(key)}>
                {label}
            </TableSortLabel>
        </TableCell>
    );

    return (
        <Paper>
            {/* A bounded height makes the sticky header useful: the table scrolls inside its panel. */}
            <TableContainer sx={{maxHeight: "calc(100dvh - 260px)", borderRadius: "12px"}}>
                <Table stickyHeader size="small" aria-label="Adresses du carnet">
                    <TableHead>
                        <TableRow>
                            {header("name", "Nom")}
                            {header("address", "Adresse")}
                            {header("city", "Code postal et localité")}
                            <TableCell>E-mail</TableCell>
                            <TableCell padding="checkbox"><Box component="span" sx={visuallyHidden}>Actions</Box></TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {sorted.map(address => (
                            <TableRow key={address.businessId} hover>
                                <TableCell sx={{fontWeight: 700}}>{address.lastName} {address.firstName}</TableCell>
                                <TableCell>{streetLine(address)}</TableCell>
                                <TableCell>{cityLine(address)}</TableCell>
                                <TableCell sx={{color: "text.secondary", maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis"}}>
                                    {address.email}
                                </TableCell>
                                <TableCell padding="checkbox" align="right">
                                    <DeleteButton address={address} onDelete={onDelete}/>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Paper>
    );
}

export default AddressList;
