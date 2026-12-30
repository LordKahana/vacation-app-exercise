<script setup lang="ts">
import { computed } from "vue";
import AppLogo from "@/components/AppLogo.vue";
import NotificationBell from "@/components/NotificationBell.vue";
import UserMenu from "@/components/UserMenu.vue";
import { store } from "@/store";

const links = computed(() => [
  store.state.auth.user?.role === "validator"
    ? { to: "/requests", label: "Requests", section: "/requests" }
    : { to: "/requests/mine", label: "My vacations", section: "/requests" },
  { to: "/calendar", label: "Team calendar", section: "/calendar" },
]);
</script>

<template>
  <header class="border-b bg-card">
    <div class="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 px-4 sm:gap-x-10 sm:px-6">
      <AppLogo class="py-4" />
      <!-- On phones the links move to a row of their own, below the logo. -->
      <nav class="order-last flex w-full gap-6 sm:order-none sm:w-auto">
        <RouterLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="border-b-3 py-3 text-sm font-medium hover:text-foreground sm:py-5"
          :class="$route.path.startsWith(link.section) ? 'border-primary' : 'border-transparent text-muted-foreground'"
        >
          {{ link.label }}
        </RouterLink>
      </nav>
      <div class="ml-auto flex items-center gap-1">
        <NotificationBell />
        <UserMenu />
      </div>
    </div>
  </header>

  <main class="mx-auto max-w-6xl px-4 py-8 sm:px-6">
    <!-- The key gives each address a fresh page, also when going from one request to another. -->
    <RouterView :key="$route.path" />
  </main>
</template>
