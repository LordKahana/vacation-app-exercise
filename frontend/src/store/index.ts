import { createStore } from "vuex";
import { auth, type AuthState } from "./auth";
import { requests, type RequestsState } from "./requests";

export type RootState = { auth: AuthState; requests: RequestsState };

export const store = createStore<RootState>({ modules: { auth, requests } });
