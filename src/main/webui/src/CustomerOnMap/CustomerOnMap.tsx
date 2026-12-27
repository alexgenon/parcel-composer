import {Box, Typography} from "@mui/material";
import {MapOutlined} from "@mui/icons-material";
import PageHeader from "../ui/PageHeader";

function CustomerOnMap() {
    return (
        <Box sx={{maxWidth: 760}}>
            <PageHeader title="Carte des clients"/>
            <Box sx={{border: 1, borderColor: "divider", borderStyle: "dashed", borderRadius: 3, p: {xs: 3, md: 5},
                display: "flex", gap: 2.5, alignItems: "flex-start", bgcolor: "background.paper"}}>
                <MapOutlined sx={{fontSize: 40, color: "secondary.main"}}/>
                <Box>
                    <Typography variant="h2" component="p" sx={{mb: 0.5}}>La carte des clients arrive bientôt</Typography>
                    <Typography sx={{color: "text.secondary", maxWidth: 520}}>
                        Elle montrera où vivent les clients du carnet d'adresses. En attendant, le carnet reste
                        consultable dans l'onglet « Carnet ».
                    </Typography>
                </Box>
            </Box>
        </Box>
    );
}

export default CustomerOnMap;
