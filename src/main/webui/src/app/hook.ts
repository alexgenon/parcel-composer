import type {AppDispatch, RootState} from "./store";
import {useDispatch, useSelector} from "react-redux";

// react-redux 9 idiom: pre-typed hooks via .withTypes() instead of TypedUseSelectorHook
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
