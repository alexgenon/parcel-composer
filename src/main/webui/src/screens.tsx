import type {ReactNode} from "react";
import {ContactsOutlined, LocalShippingOutlined, MapOutlined} from "@mui/icons-material";

export interface ApplicationScreen {
    /** Short label for the navigation (top tabs and bottom navigation). */
    name: string
    path: string
    icon: ReactNode
}

export const screens: ApplicationScreen[] = [
    {name: "Préparer", path: "/", icon: <LocalShippingOutlined/>},
    {name: "Carnet", path: "/addresses", icon: <ContactsOutlined/>},
    {name: "Carte", path: "/map", icon: <MapOutlined/>},
];
