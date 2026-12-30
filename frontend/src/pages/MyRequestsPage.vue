<script setup lang="ts">
import { CalendarPlusIcon, ChevronRightIcon } from "@lucide/vue";
import { computed } from "vue";
import BalanceSummary from "@/components/BalanceSummary.vue";
import LoadError from "@/components/LoadError.vue";
import StatusBadge from "@/components/StatusBadge.vue";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { countDays, formatDates } from "@/dates";
import { store } from "@/store";
import { useLoad } from "@/useLoad";

const requests = computed(() => store.state.requests.mine);
const { isLoading, errorMessage, reload } = useLoad(() => store.dispatch("requests/loadMine"));
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-4">
    <h1 class="text-2xl font-semibold tracking-tight">My vacations</h1>
    <Button as-child>
      <RouterLink to="/requests/new">
        <CalendarPlusIcon data-icon="inline-start" />
        Request vacation
      </RouterLink>
    </Button>
  </div>

  <div class="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
    <BalanceSummary class="lg:order-last" />

    <LoadError v-if="errorMessage" :message="errorMessage" @retry="reload" />
    <div v-else-if="isLoading" class="flex flex-col gap-2">
      <Skeleton v-for="row in 4" :key="row" class="h-18" />
    </div>
    <Empty v-else-if="requests.length === 0" class="border bg-card py-16">
      <EmptyHeader>
        <EmptyTitle>No vacations yet</EmptyTitle>
        <EmptyDescription>Your requests will show up here, with their status.</EmptyDescription>
      </EmptyHeader>
    </Empty>
    <ul v-else class="divide-y overflow-hidden rounded-xl border bg-card">
      <li v-for="request in requests" :key="request.id">
        <RouterLink
          :to="`/requests/${request.id}`"
          class="flex items-center gap-4 px-5 py-4 outline-none hover:bg-muted/50 focus-visible:bg-muted"
        >
          <div class="min-w-0 flex-1">
            <p class="font-medium">{{ formatDates(request) }}</p>
            <p class="truncate text-sm text-muted-foreground">
              {{ countDays(request.workingDays) }}<template v-if="request.reason">, {{ request.reason }}</template>
            </p>
          </div>
          <StatusBadge :status="request.status" />
          <ChevronRightIcon class="size-4 shrink-0 text-muted-foreground" />
        </RouterLink>
      </li>
    </ul>
  </div>
</template>
