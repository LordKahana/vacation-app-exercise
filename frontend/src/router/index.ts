import { createRouter, createWebHistory } from "vue-router";
import AppLayout from "@/components/AppLayout.vue";
import AllRequestsPage from "@/pages/AllRequestsPage.vue";
import CalendarPage from "@/pages/CalendarPage.vue";
import LoginPage from "@/pages/LoginPage.vue";
import MyRequestsPage from "@/pages/MyRequestsPage.vue";
import RequestDetailsPage from "@/pages/RequestDetailsPage.vue";
import RequestFormPage from "@/pages/RequestFormPage.vue";
import { getToken } from "@/session";
import { store } from "@/store";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/login", component: LoginPage },
    {
      path: "/",
      component: AppLayout,
      children: [
        { path: "requests/mine", component: MyRequestsPage, meta: { role: "requester" } },
        // props: true hands the :id in the address to the page as a prop.
        { path: "requests/new", component: RequestFormPage, meta: { role: "requester" } },
        { path: "requests/:id/edit", component: RequestFormPage, props: true, meta: { role: "requester" } },
        { path: "requests/:id", component: RequestDetailsPage, props: true },
        { path: "requests", component: AllRequestsPage, meta: { role: "validator" } },
        { path: "calendar", component: CalendarPage },
      ],
    },
    { path: "/:unknown(.*)", redirect: "/" },
  ],
});

// Runs before every page change. The backend checks everything again, this only picks the right screen.
router.beforeEach(async (to) => {
  if (!getToken()) {
    return to.path === "/login" || { path: "/login", query: { redirect: to.fullPath } };
  }

  // After a page refresh the token is still there, but the store is empty.
  if (!store.state.auth.user) await store.dispatch("auth/loadUser");

  const role = store.state.auth.user!.role;
  const homePage = role === "validator" ? "/requests" : "/requests/mine";
  const wrongRole = to.meta.role && to.meta.role !== role;
  if (to.path === "/" || to.path === "/login" || wrongRole) return homePage;
});
