import {Box, Chip, IconButton, List, ListItem, ListItemButton, ListItemText, Tooltip, Typography} from "@mui/material";
import {AddCircleOutlined, DeleteOutlined} from "@mui/icons-material";
import type {Address} from "../Address/Address";
import {fullName, oneLineAddress} from "../Address/addressFormat";

export interface SearchResultsProps {
    candidateAddresses: Address[]
    countsInBatch: ReadonlyMap<string, number>
    addressClicked: (address: Address) => void
    removeAddress: (address: Address) => void
}

/**
 * Address-book matches. A row is added by clicking it, or by Tab-ing to it and pressing Enter or Space
 * (ListItemButton is a native button role): Enter in the address field above never picks a result.
 */
function SearchResults({candidateAddresses, countsInBatch, addressClicked, removeAddress}: SearchResultsProps) {
    return (
        <List disablePadding aria-label="Adresses du carnet"
              sx={{border: 1, borderColor: "divider", borderRadius: 3, bgcolor: "background.paper", overflow: "hidden"}}>
            {candidateAddresses.map((address, index) => {
                const name = fullName(address);
                const count = countsInBatch.get(address.businessId) ?? 0;
                return (
                    <ListItem key={address.businessId}
                              disablePadding
                              divider={index < candidateAddresses.length - 1}
                              secondaryAction={
                                  <Tooltip title="Supprimer du carnet">
                                      <IconButton edge="end" aria-label={`Supprimer ${name} du carnet`}
                                                  onClick={() => removeAddress(address)}>
                                          <DeleteOutlined/>
                                      </IconButton>
                                  </Tooltip>
                              }>
                        <ListItemButton onClick={() => addressClicked(address)}
                                        aria-label={`Ajouter ${name} à l'envoi`}
                                        sx={{py: 1.25, gap: 1.5, alignItems: "flex-start"}}>
                            <AddCircleOutlined sx={{mt: 0.25, color: "text.secondary"}}/>
                            <ListItemText
                                primary={
                                    <Box component="span" sx={{display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1}}>
                                        <Typography component="span" sx={{fontWeight: 700}}>{name}</Typography>
                                        {count > 0 && <Chip size="small" variant="outlined" color="secondary"
                                                            label={`Déjà ${count}× dans l'envoi`}/>}
                                    </Box>
                                }
                                secondary={oneLineAddress(address)}
                                slotProps={{secondary: {sx: {color: "text.secondary"}}}}
                            />
                        </ListItemButton>
                    </ListItem>
                );
            })}
        </List>
    );
}

export default SearchResults
