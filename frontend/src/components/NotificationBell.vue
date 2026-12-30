<script setup lang="ts">
import { BellIcon } from "@lucide/vue";
import { useIntervalFn } from "@vueuse/core";
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { api } from "@/api/client";
import LoadError from "@/components/LoadError.vue";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDates, formatTime } from "@/dates";
import { store } from "@/store";
import type { Notification } from "@/types";
import { useLoad } from "@/useLoad";

const ONE_MINUTE = 60_000;

const route = useRoute();
const router = useRouter();

const notifications = ref<Notification[]>([]);
const unreadCount = computed(() => notifications.value.filter(({ readAt }) => !readAt).length);

const { errorMessage, reload } = useLoad(async () => {
  const { data } = await api.get("/notifications");
  notifications.value = data;
});
// Stops by itself when the user logs out and the bell disappears.
useIntervalFn(reload, ONE_MINUTE);

async function toggle(isOpen: boolean) {
  await reload();
  // The list on the screen keeps its unread marks until the menu closes, so the user sees what is new.
  // If this call fails they simply stay unread.
  if (isOpen) api.post("/notifications/read").catch(() => {});
}

function openRequest(id: number) {
  const page = `/requests/${id}`;
  // Already on that page: load it again, because the news is probably about its status.
  if (route.path === page) store.dispatch("requests/open", id);
  else router.push(page);
}
</script>

<template>
  <DropdownMenu @update:open="toggle">
    <DropdownMenuTrigger as-child>
      <Button variant="ghost" size="icon" class="relative" :aria-label="`Notifications, ${unreadCount} unread`">
        <BellIcon />
        <span
          v-if="unreadCount > 0"
          class="absolute -top-0.5 -right-0.5 grid h-4.5 min-w-4.5 place-content-center rounded-full bg-destructive px-1 text-xs font-semibold text-white"
        >
          {{ unreadCount }}
        </span>
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" class="max-h-96 w-80">
      <LoadError v-if="errorMessage" :message="errorMessage" @retry="reload" />
      <p v-else-if="notifications.length === 0" class="p-4 text-center text-sm text-muted-foreground">
        Nothing yet. News about vacation requests will show up here.
      </p>
      <DropdownMenuGroup v-else>
        <DropdownMenuItem
          v-for="notification in notifications"
          :key="notification.id"
          class="items-start gap-3 p-2.5"
          @select="openRequest(notification.request.id)"
        >
          <span class="mt-1.5 size-2 shrink-0 rounded-full" :class="{ 'bg-primary': !notification.readAt }" />
          <div>
            <p :class="{ 'font-semibold': !notification.readAt }">
              {{ notification.message }}<span v-if="!notification.readAt" class="sr-only"> (new)</span>
            </p>
            <p class="text-muted-foreground">{{ formatDates(notification.request) }}</p>
            <p class="text-xs text-muted-foreground">{{ formatTime(notification.createdAt) }}</p>
          </div>
        </DropdownMenuItem>
      </DropdownMenuGroup>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
