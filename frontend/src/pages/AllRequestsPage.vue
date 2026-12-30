<script setup lang="ts">
// The filters live in the address, so they survive a refresh and the browser's back button.
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { api } from "@/api/client";
import LoadError from "@/components/LoadError.vue";
import TeamRequests from "@/components/TeamRequests.vue";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLoad } from "@/useLoad";

const route = useRoute();
const router = useRouter();

const requesters = ref<{ id: number; name: string }[]>([]);
const { errorMessage, reload } = useLoad(async () => {
  const { data } = await api.get("/users");
  requesters.value = data;
});

const statuses = ["pending", "approved", "rejected", "cancelled", "all"];

function withFilter(name: "status" | "userId", value: unknown) {
  // Page 2 of the old results means nothing in the new ones.
  return { query: { ...route.query, [name]: String(value), page: undefined } };
}
</script>

<template>
  <h1>Requests</h1>

  <div class="mt-8 flex flex-col-reverse justify-between gap-4 border-b sm:flex-row sm:items-center">
    <nav aria-label="Status" class="-mb-px flex gap-6 overflow-x-auto">
      <RouterLink
        v-for="status in statuses"
        :key="status"
        :to="withFilter('status', status)"
        class="border-b-2 py-3 text-sm capitalize transition-colors hover:text-foreground"
        :class="
          status === (route.query.status ?? 'pending')
            ? 'border-primary font-medium'
            : 'border-transparent text-muted-foreground hover:border-input'
        "
      >
        {{ status }}
      </RouterLink>
    </nav>

    <Select :model-value="route.query.userId ?? 'all'" @update:model-value="router.push(withFilter('userId', $event))">
      <SelectTrigger aria-label="Employee" class="w-44 sm:mb-2"><SelectValue /></SelectTrigger>
      <SelectContent position="popper">
        <SelectGroup>
          <SelectItem value="all">Everyone</SelectItem>
          <SelectItem v-for="requester in requesters" :key="requester.id" :value="String(requester.id)">
            {{ requester.name }}
          </SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  </div>

  <LoadError v-if="errorMessage" class="mt-6" :message="errorMessage" @retry="reload" />
  <!-- The key changes with the filters and the page, so the list starts again and loads the new results. -->
  <TeamRequests v-else :key="route.fullPath" />
</template>
