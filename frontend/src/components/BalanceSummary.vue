<script setup lang="ts">
import { computed, ref } from "vue";
import { api } from "@/api/client";
import LoadError from "@/components/LoadError.vue";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { countDays } from "@/dates";
import type { Balance } from "@/types";
import { useLoad } from "@/useLoad";

const thisYear = new Date().getFullYear();
const year = ref(thisYear);
const otherYear = computed(() => (year.value === thisYear ? thisYear + 1 : thisYear));
const balance = ref<Balance>();

const { isLoading, errorMessage, reload } = useLoad(async () => {
  const { data } = await api.get("/balance", { params: { year: year.value } });
  balance.value = data;
});

function switchYear() {
  year.value = otherYear.value;
  reload();
}

// One mark per day of the allowance, or more when the user has asked for more.
const marks = computed(() => {
  const { allowance, approved, pending } = balance.value!;
  return Array.from({ length: Math.max(allowance, approved + pending) }, (_, index) => {
    if (index < approved) return "bg-approved";
    if (index < approved + pending) return "bg-pending-stripes";
    return "bg-border";
  });
});
</script>

<template>
  <section aria-label="Vacation balance">
    <LoadError v-if="errorMessage" :message="errorMessage" @retry="reload" />
    <Skeleton v-else-if="!balance" class="h-28" />
    <div v-else class="transition-opacity" :class="{ 'opacity-50': isLoading }">
      <div class="flex items-baseline justify-between gap-4">
        <p>
          <strong
            class="mr-2 font-heading text-3xl font-normal tracking-tight"
            :class="{ 'text-destructive': balance.left < 0 }"
          >
            {{ countDays(Math.abs(balance.left)) }}
          </strong>
          <span class="text-muted-foreground">
            {{ balance.left < 0 ? "over your allowance" : "left" }} of {{ balance.allowance }} in {{ year }}
          </span>
        </p>
        <Button variant="link" class="h-auto p-0" :disabled="isLoading" @click="switchYear">Show {{ otherYear }}</Button>
      </div>

      <!-- The marks appear one after the other, like days being ticked off. -->
      <div aria-hidden="true" class="mt-5 flex gap-[3px] sm:gap-1">
        <span
          v-for="(color, index) in marks"
          :key="index"
          class="h-7 flex-1 animate-in rounded-[3px] duration-300 fill-mode-backwards fade-in"
          :class="color"
          :style="{ animationDelay: `${index * 15}ms` }"
        />
      </div>

      <p class="mt-3 text-sm text-muted-foreground">
        {{ countDays(balance.approved) }} approved, {{ countDays(balance.pending) }} pending. Weekends don't count.
      </p>
    </div>
  </section>
</template>
