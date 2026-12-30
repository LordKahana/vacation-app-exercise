<script setup lang="ts">
import { CalendarPlusIcon } from "@lucide/vue";
import { computed } from "vue";
import BalanceSummary from "@/components/BalanceSummary.vue";
import LoadError from "@/components/LoadError.vue";
import RequestList from "@/components/RequestList.vue";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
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
    <RequestList v-else :requests="requests" />
  </div>
</template>
