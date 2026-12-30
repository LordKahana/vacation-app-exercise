<script setup lang="ts">
// One page of the team's requests, for the filters in the address, such as ?status=approved&page=2.
import { computed, ref } from "vue";
import { useRoute } from "vue-router";
import { api } from "@/api/client";
import LoadError from "@/components/LoadError.vue";
import RequestList from "@/components/RequestList.vue";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import type { User, VacationRequest } from "@/types";
import { useLoad } from "@/useLoad";

const { query } = useRoute();

// The backend has no "all": a filter that is left out means everything.
const withoutAll = (filter: unknown) => (filter === "all" ? undefined : filter);

const requests = ref<(VacationRequest & { user: User })[]>([]);
const total = ref(0);
const pageSize = ref(1);

const { isLoading, errorMessage, reload } = useLoad(async () => {
  // Without a filter the validator sees what is waiting for a decision.
  const status = withoutAll(query.status ?? "pending");
  const userId = withoutAll(query.userId);
  const { data } = await api.get("/requests", { params: { status, userId, page: query.page } });
  requests.value = data.requests;
  total.value = data.total;
  pageSize.value = data.pageSize;
});

const page = Number(query.page ?? 1);
const pageCount = computed(() => Math.ceil(total.value / pageSize.value));
</script>

<template>
  <LoadError v-if="errorMessage" :message="errorMessage" @retry="reload" />
  <div v-else-if="isLoading" class="flex flex-col gap-2">
    <Skeleton v-for="row in 6" :key="row" class="h-24" />
  </div>
  <Empty v-else-if="requests.length === 0" class="border bg-card py-16">
    <EmptyHeader>
      <EmptyTitle>No requests found</EmptyTitle>
      <EmptyDescription>Nothing matches these filters.</EmptyDescription>
    </EmptyHeader>
    <EmptyContent>
      <Button variant="outline" as-child>
        <RouterLink to="/requests?status=all">Show all requests</RouterLink>
      </Button>
    </EmptyContent>
  </Empty>
  <template v-else>
    <RequestList :requests="requests" />
    <nav v-if="pageCount > 1" aria-label="Pages" class="mt-4 flex items-center justify-between gap-4">
      <Button variant="outline" :disabled="page === 1" @click="$router.push({ query: { ...query, page: page - 1 } })">
        Previous
      </Button>
      <p class="text-sm text-muted-foreground">Page {{ page }} of {{ pageCount }}, {{ total }} requests</p>
      <Button
        variant="outline"
        :disabled="page === pageCount"
        @click="$router.push({ query: { ...query, page: page + 1 } })"
      >
        Next
      </Button>
    </nav>
  </template>
</template>
