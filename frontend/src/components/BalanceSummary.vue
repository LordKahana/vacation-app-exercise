<script setup lang="ts">
import { ChevronLeftIcon, ChevronRightIcon } from "@lucide/vue";
import { computed, ref } from "vue";
import { api } from "@/api/client";
import LoadError from "@/components/LoadError.vue";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { countDays } from "@/dates";
import type { Balance } from "@/types";
import { useLoad } from "@/useLoad";

const year = ref(new Date().getFullYear());
const balance = ref<Balance>();

const { isLoading, errorMessage, reload } = useLoad(async () => {
  const { data } = await api.get("/balance", { params: { year: year.value } });
  balance.value = data;
});

function changeYear(step: number) {
  year.value += step;
  reload();
}

// One square per day of the allowance, or more when the user has asked for more. Each row is two working weeks.
const squares = computed(() => {
  const { allowance, approved, pending } = balance.value!;
  return Array.from({ length: Math.max(allowance, approved + pending) }, (_, index) => {
    if (index < approved) return "bg-approved";
    if (index < approved + pending) return "bg-pending-stripes";
    return "bg-muted";
  });
});
</script>

<template>
  <section class="rounded-xl border bg-card p-5" aria-label="Vacation balance">
    <div class="flex items-center justify-between">
      <h2 class="font-semibold">Balance for {{ year }}</h2>
      <div class="flex gap-1">
        <Button variant="ghost" size="icon" aria-label="Previous year" :disabled="isLoading" @click="changeYear(-1)">
          <ChevronLeftIcon />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Next year" :disabled="isLoading" @click="changeYear(1)">
          <ChevronRightIcon />
        </Button>
      </div>
    </div>

    <LoadError v-if="errorMessage" class="mt-3" :message="errorMessage" @retry="reload" />
    <Skeleton v-else-if="!balance" class="mt-3 h-20" />
    <div v-else class="mt-3 flex flex-col gap-3" :class="{ 'opacity-50': isLoading }">
      <p>
        <strong v-if="balance.left < 0" class="text-destructive">{{ countDays(-balance.left) }} over your allowance</strong>
        <strong v-else>{{ countDays(balance.left) }} left</strong>
        <span class="text-muted-foreground"> out of {{ balance.allowance }}</span>
      </p>
      <div aria-hidden="true" class="grid w-fit grid-cols-10 gap-1">
        <span v-for="(color, index) in squares" :key="index" class="size-5 rounded-sm" :class="color" />
      </div>
      <p class="text-sm text-muted-foreground">
        {{ countDays(balance.approved) }} approved, {{ countDays(balance.pending) }} pending. Weekends don't count.
      </p>
    </div>
  </section>
</template>
