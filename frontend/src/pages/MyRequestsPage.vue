<script setup lang="ts">
import { getLocalTimeZone, today } from "@internationalized/date";
import { CalendarPlusIcon } from "@lucide/vue";
import { computed } from "vue";
import BalanceSummary from "@/components/BalanceSummary.vue";
import LoadError from "@/components/LoadError.vue";
import RequestList from "@/components/RequestList.vue";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { store } from "@/store";
import type { VacationRequest } from "@/types";
import { useLoad } from "@/useLoad";

const requests = computed(() => store.state.requests.mine);
const todayDate = today(getLocalTimeZone()).toString();
const isUpcoming = ({ status, endDate }: VacationRequest) =>
  (status === "pending" || status === "approved") && endDate >= todayDate;

// The list comes with the latest vacation first. For the upcoming ones the next vacation goes on top.
const upcoming = computed(() => requests.value.filter(isUpcoming).reverse());
const closed = computed(() => requests.value.filter((request) => !isUpcoming(request)));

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
    <div v-else class="flex flex-col gap-8">
      <section>
        <h2 class="mb-3 font-semibold">Upcoming</h2>
        <RequestList v-if="upcoming.length > 0" :requests="upcoming" />
        <p v-else class="text-muted-foreground">Nothing planned. Time for a break?</p>
      </section>
      <section v-if="closed.length > 0">
        <h2 class="mb-3 font-semibold">Past, rejected and cancelled</h2>
        <RequestList :requests="closed" />
      </section>
    </div>
  </div>
</template>
