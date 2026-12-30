import type { Module } from "vuex";
import { api } from "@/api/client";
import type { RequestDetails, VacationDates, VacationRequest } from "@/types";
import type { RootState } from ".";

export type RequestsState = {
  mine: VacationRequest[];
  /** The request on the details or edit screen. */
  opened: RequestDetails | null;
};

type RequestForm = VacationDates & { reason: string };

export const requests: Module<RequestsState, RootState> = {
  namespaced: true,
  state: () => ({ mine: [], opened: null }),
  mutations: {
    setMine(state, requests: VacationRequest[]) {
      state.mine = requests;
    },
    setOpened(state, request: RequestDetails) {
      state.opened = request;
    },
  },
  actions: {
    async loadMine({ commit }) {
      const { data } = await api.get("/requests/mine");
      commit("setMine", data);
    },
    async open({ commit }, id: number) {
      const { data } = await api.get(`/requests/${id}`);
      commit("setOpened", data);
    },
    async create(_context, form: RequestForm) {
      await api.post("/requests", form);
    },
    async edit(_context, { id, ...form }: RequestForm & { id: number }) {
      await api.put(`/requests/${id}`, form);
    },
    async cancel({ dispatch }, id: number) {
      await api.post(`/requests/${id}/cancel`);
      await dispatch("open", id);
    },
    async approve(_context, id: number) {
      await api.post(`/requests/${id}/approve`);
    },
    async reject(_context, { id, comment }: { id: number; comment: string }) {
      await api.post(`/requests/${id}/reject`, { comment });
    },
  },
};
