import {type ChangeEvent, type FormEvent, useState} from "react";
import {Box, Button, TextField, type TextFieldProps} from "@mui/material";
import Grid from "@mui/material/Grid";
import {AddressBuilder} from "./Address";

/** The fields the form edits (the builder's data, without its methods). */
type AddressFields = Pick<AddressBuilder,
    "firstName" | "lastName" | "street" | "streetNb" | "postboxLetter" | "postcode" | "city" | "email">;

/** Bpost refuses a line without these. */
const REQUIRED: readonly (keyof AddressFields)[] = ["firstName", "lastName", "street", "streetNb", "postcode", "city"];

const isFilled = (address: AddressFields, field: keyof AddressFields) =>
    field === "postcode" ? address.postcode > 0 : String(address[field] ?? "").trim().length > 0;

export interface AddressEditorProps {
    address: AddressBuilder;
    saveLabel: string;
    onSave: (address: AddressBuilder) => void;
    onCancel?: () => void;
    saving?: boolean;
}

export function AddressEditor({address, saveLabel, onSave, onCancel, saving = false}: AddressEditorProps) {
    const [edited, setEdited] = useState<AddressBuilder>(address);
    const [touched, setTouched] = useState<ReadonlySet<keyof AddressFields>>(new Set());

    // A typed copy instead of a JSON round trip: Object.assign onto a new builder keeps the class (and its methods).
    const update = (patch: Partial<AddressFields>) =>
        setEdited(previous => Object.assign(new AddressBuilder(), previous, patch));

    const missing = REQUIRED.filter(field => !isFilled(edited, field));
    const valid = missing.length === 0;

    const field = (name: keyof AddressFields, label: string, props: TextFieldProps = {}): TextFieldProps => {
        const required = REQUIRED.includes(name);
        const showError = required && touched.has(name) && !isFilled(edited, name);
        return {
            id: `address-${name}`,
            name,
            label,
            required,
            fullWidth: true,
            error: showError,
            helperText: showError ? "Obligatoire pour Bpost" : undefined,
            onBlur: () => setTouched(previous => new Set(previous).add(name)),
            ...props,
        };
    };

    const text = (name: Exclude<keyof AddressFields, "postcode">) => ({
        value: edited[name] ?? "",
        onChange: (e: ChangeEvent<HTMLInputElement>) => update({[name]: e.target.value}),
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (valid) {
            onSave(edited);
        } else {
            setTouched(new Set(REQUIRED));
        }
    };

    return (
        <Box component="form" onSubmit={submit} noValidate>
            <Grid container spacing={1.5}>
                <Grid size={{xs: 12, sm: 6}}>
                    <TextField {...field("firstName", "Prénom", {autoComplete: "off"})} {...text("firstName")}/>
                </Grid>
                <Grid size={{xs: 12, sm: 6}}>
                    <TextField {...field("lastName", "Nom")} {...text("lastName")}/>
                </Grid>
                <Grid size={{xs: 12, sm: 8}}>
                    <TextField {...field("street", "Rue")} {...text("street")}/>
                </Grid>
                <Grid size={{xs: 6, sm: 2}}>
                    <TextField {...field("streetNb", "Numéro", {slotProps: {htmlInput: {inputMode: "numeric"}}})}
                               {...text("streetNb")}/>
                </Grid>
                <Grid size={{xs: 6, sm: 2}}>
                    <TextField {...field("postboxLetter", "Boîte")} {...text("postboxLetter")}/>
                </Grid>
                <Grid size={{xs: 5, sm: 3}}>
                    <TextField {...field("postcode", "Code postal", {
                        slotProps: {htmlInput: {inputMode: "numeric", pattern: "[0-9]*", maxLength: 6}},
                    })}
                               value={edited.postcode > 0 ? String(edited.postcode) : ""}
                               onChange={e => update({postcode: Number(e.target.value.replace(/\D/g, "")) || 0})}/>
                </Grid>
                <Grid size={{xs: 7, sm: 9}}>
                    <TextField {...field("city", "Localité")} {...text("city")}/>
                </Grid>
                <Grid size={12}>
                    <TextField {...field("email", "E-mail (facultatif)", {type: "email", slotProps: {htmlInput: {inputMode: "email"}}})}
                               {...text("email")}/>
                </Grid>
            </Grid>
            <Box sx={{display: "flex", gap: 1, mt: 2, flexWrap: "wrap"}}>
                <Button type="submit" variant="contained" size="large" disabled={!valid || saving}>
                    {saveLabel}
                </Button>
                {onCancel && <Button size="large" onClick={onCancel}>Annuler</Button>}
            </Box>
        </Box>
    );
}
