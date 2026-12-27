import {Provider} from "react-redux";
import {BrowserRouter, Route, Routes} from "react-router";
import {CssBaseline, ThemeProvider} from "@mui/material";
import {store} from "./app/store";
import {theme} from "./theme";
import {ToastProvider} from "./ui/Toast";
import AppShell from "./AppShell";
import ParcelComposer from "./Parcel/Parcel-composer";
import AddressBook from "./AddressBook/AddressBook";
import CustomerOnMap from "./CustomerOnMap/CustomerOnMap";

function App() {
    return (
        <Provider store={store}>
            <ThemeProvider theme={theme}>
                <CssBaseline/>
                <ToastProvider>
                    <BrowserRouter>
                        <Routes>
                            <Route path="/" element={<AppShell/>}>
                                <Route index element={<ParcelComposer/>}/>
                                <Route path="addresses" element={<AddressBook/>}/>
                                <Route path="map" element={<CustomerOnMap/>}/>
                            </Route>
                        </Routes>
                    </BrowserRouter>
                </ToastProvider>
            </ThemeProvider>
        </Provider>
    );
}

export default App;
