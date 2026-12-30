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
  <header class="border-b">
    <div class="mx-auto flex max-w-[68rem] flex-wrap items-center gap-x-4 px-5 sm:gap-x-12 sm:px-8">
      <AppLogo class="py-4" />
      <!-- On phones the links move to a row of their own, below the logo. -->
      <nav class="order-last flex w-full gap-7 sm:order-none sm:w-auto">
        <!-- The line under the current page lies on top of the header's own line. -->
        <RouterLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="-mb-px border-b-2 py-3 text-sm transition-colors hover:text-foreground sm:py-5.5"
          :class="
            $route.path.startsWith(link.section)
              ? 'border-primary font-medium'
              : 'border-transparent text-muted-foreground hover:border-input'
          "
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

  <!-- The key gives each address a fresh page, also when going from one request to another. -->
  <main :key="$route.path" class="mx-auto max-w-[68rem] animate-in px-5 pt-10 pb-20 duration-300 fade-in sm:px-8 sm:pt-14">
    <RouterView />
  </main>
</template>
