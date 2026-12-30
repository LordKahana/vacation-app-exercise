import { createStore } from "vuex";
import { auth, type AuthState } from "./auth";

export type RootState = { auth: AuthState };

export const store = createStore<RootState>({ modules: { auth } });
