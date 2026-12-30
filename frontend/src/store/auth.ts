import type { Module } from "vuex";
import { api } from "@/api/client";
import { saveToken } from "@/session";
import type { User } from "@/types";
import type { RootState } from ".";

export type AuthState = { user: User | null };

export const auth: Module<AuthState, RootState> = {
  namespaced: true,
  state: () => ({ user: null }),
  mutations: {
    setUser(state, user: User) {
      state.user = user;
    },
  },
  actions: {
    async logIn({ commit }, credentials: { email: string; password: string }) {
      const { data } = await api.post("/auth/login", credentials);
      saveToken(data.token);
      commit("setUser", data.user);
    },
    async loadUser({ commit }) {
      const { data } = await api.get("/auth/me");
      commit("setUser", data);
    },
  },
};
