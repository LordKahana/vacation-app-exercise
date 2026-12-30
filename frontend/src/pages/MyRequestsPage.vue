<script setup lang="ts">
import { getLocalTimeZone, today } from "@internationalized/date";
import { CalendarPlusIcon } from "@lucide/vue";
import { computed } from "vue";
import BalanceSummary from "@/components/BalanceSummary.vue";
import EmptyWeek from "@/components/EmptyWeek.vue";
import LoadError from "@/components/LoadError.vue";
import RequestList from "@/components/RequestList.vue";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { store } from "@/store";
import type { VacationRequest } from "@/types";
import { useLoad } from "@/useLoad";

const ONE_DAY = 24 * 60 * 60 * 1000;

const requests = computed(() => store.state.requests.mine);
const todayDate = today(getLocalTimeZone()).toString();
const isUpcoming = ({ status, endDate }: VacationRequest) =>
  (status === "pending" || status === "approved") && endDate >= todayDate;

// The list comes with the latest vacation first. For the upcoming ones the next vacation goes on top.
const upcoming = computed(() => requests.value.filter(isUpcoming).reverse());
const closed = computed(() => requests.value.filter((request) => !isUpcoming(request)));

const nextBreak = computed(() => {
  const next = upcoming.value.find(({ status }) => status === "approved");
  if (!next) return "Everyone needs a break now and then.";
  const daysLeft = (Date.parse(next.startDate) - Date.parse(todayDate)) / ONE_DAY;
  if (daysLeft <= 0) return "You're on vacation right now. Enjoy it.";
  return daysLeft === 1 ? "Your next break starts tomorrow." : `Your next break starts in ${daysLeft} days.`;
});

const { isLoading, errorMessage, reload } = useLoad(() => store.dispatch("requests/loadMine"));
</script>

<template>
  <div class="flex flex-wrap items-start justify-between gap-4">
    <div>
      <h1>My vacations</h1>
      <!-- Keeps its height while the requests load. -->
      <p class="mt-1.5 min-h-[1.5em] text-muted-foreground">{{ isLoading || errorMessage ? "" : nextBreak }}</p>
    </div>
    <Button size="lg" as-child>
      <RouterLink to="/requests/new">
        <CalendarPlusIcon data-icon="inline-start" />
        Request vacation
      </RouterLink>
    </Button>
  </div>

  <BalanceSummary class="mt-12" />

  <div class="mt-14">
    <LoadError v-if="errorMessage" :message="errorMessage" @retry="reload" />
    <div v-else-if="isLoading" class="flex flex-col gap-3">
      <Skeleton v-for="row in 4" :key="row" class="h-12" />
    </div>
    <Empty v-else-if="requests.length === 0" class="py-16">
      <EmptyHeader>
        <EmptyWeek />
        <EmptyTitle>A whole year of free days</EmptyTitle>
        <EmptyDescription>Pick some dates and send your first request. You can follow it from here.</EmptyDescription>
      </EmptyHeader>
    </Empty>
    <div v-else class="flex flex-col gap-12">
      <section>
        <h2 class="mb-3">Upcoming</h2>
        <RequestList v-if="upcoming.length > 0" :requests="upcoming" />
        <p v-else class="text-muted-foreground">Nothing planned yet.</p>
      </section>
      <section v-if="closed.length > 0">
        <h2 class="mb-3">Past, rejected and cancelled</h2>
        <RequestList :requests="closed" />
      </section>
    </div>
  </div>
</template>
