<script setup lang="ts">
// Rows of requests that open their details. Shows the names when the requests come with their user.
import { ChevronRightIcon } from "@lucide/vue";
import PersonAvatar from "@/components/PersonAvatar.vue";
import StatusBadge from "@/components/StatusBadge.vue";
import { countDays, formatDates } from "@/dates";
import type { User, VacationRequest } from "@/types";

defineProps<{ requests: (VacationRequest & { user?: User })[] }>();
</script>

<template>
  <ul class="divide-y border-y">
    <li v-for="request in requests" :key="request.id">
      <!-- One row of columns. On phones the status and the number of days move to the right of the rest. -->
      <RouterLink
        :to="`/requests/${request.id}`"
        class="group -mx-3 grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 rounded-lg px-3 py-4 transition-colors outline-none hover:bg-muted/70 focus-visible:bg-muted sm:flex sm:gap-6"
      >
        <p v-if="request.user" class="flex items-center gap-3 font-medium sm:w-44">
          <PersonAvatar :name="request.user.name" />
          {{ request.user.name }}
        </p>
        <p class="col-start-1 tabular-nums sm:w-48" :class="{ 'font-medium': !request.user }">{{ formatDates(request) }}</p>
        <p class="col-start-1 min-w-0 truncate text-muted-foreground sm:flex-1">{{ request.reason }}</p>
        <p class="col-start-2 row-start-2 text-right text-muted-foreground tabular-nums">{{ countDays(request.workingDays) }}</p>
        <StatusBadge :status="request.status" class="col-start-2 row-start-1 sm:w-22" />
        <ChevronRightIcon
          class="hidden size-4 text-muted-foreground opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100 sm:block"
        />
      </RouterLink>
    </li>
  </ul>
</template>
