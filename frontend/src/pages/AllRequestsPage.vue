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

function setFilter(name: "status" | "userId", value: unknown) {
  const filters = { ...route.query, [name]: value === "all" ? undefined : String(value) };
  // Page 2 of the old results means nothing in the new ones.
  router.push({ query: { ...filters, page: undefined } });
}
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-4">
    <h1 class="text-2xl font-semibold tracking-tight">Requests</h1>

    <div class="flex flex-wrap gap-3">
      <Select :model-value="route.query.status ?? 'all'" @update:model-value="setFilter('status', $event)">
        <SelectTrigger aria-label="Status" class="w-36"><SelectValue /></SelectTrigger>
        <SelectContent position="popper">
          <SelectGroup>
            <SelectItem value="all">Any status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>

      <Select :model-value="route.query.userId ?? 'all'" @update:model-value="setFilter('userId', $event)">
        <SelectTrigger aria-label="Employee" class="w-40"><SelectValue /></SelectTrigger>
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
  </div>

  <LoadError v-if="errorMessage" class="mt-6" :message="errorMessage" @retry="reload" />
  <!-- The key changes with the filters and the page, so the list starts again and loads the new results. -->
  <div v-else class="mt-6">
    <TeamRequests :key="route.fullPath" />
  </div>
</template>
