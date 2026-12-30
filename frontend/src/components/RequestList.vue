<script setup lang="ts">
// Rows of requests that open their details. Shows the names when the requests come with their user.
import { ChevronRightIcon } from "@lucide/vue";
import StatusBadge from "@/components/StatusBadge.vue";
import { countDays, formatDates } from "@/dates";
import type { User, VacationRequest } from "@/types";

defineProps<{ requests: (VacationRequest & { user?: User })[] }>();
</script>

<template>
  <ul class="divide-y overflow-hidden rounded-xl border bg-card">
    <li v-for="request in requests" :key="request.id">
      <RouterLink
        :to="`/requests/${request.id}`"
        class="flex items-center gap-4 px-5 py-4 outline-none hover:bg-muted/50 focus-visible:bg-muted"
      >
        <div class="min-w-0 flex-1">
          <p v-if="request.user" class="font-semibold">{{ request.user.name }}</p>
          <p :class="{ 'font-medium': !request.user }">{{ formatDates(request) }}</p>
          <p class="truncate text-sm text-muted-foreground">
            {{ countDays(request.workingDays) }}<template v-if="request.reason">, {{ request.reason }}</template>
          </p>
        </div>
        <StatusBadge :status="request.status" />
        <ChevronRightIcon class="size-4 shrink-0 text-muted-foreground" />
      </RouterLink>
    </li>
  </ul>
</template>
