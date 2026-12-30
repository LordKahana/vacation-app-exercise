<script setup lang="ts">
import { CalendarPlusIcon, ChevronLeftIcon } from "@lucide/vue";
import { computed } from "vue";
import { useRouter } from "vue-router";
import CancelRequestButton from "@/components/CancelRequestButton.vue";
import DecisionButtons from "@/components/DecisionButtons.vue";
import LoadError from "@/components/LoadError.vue";
import RequestCost from "@/components/RequestCost.vue";
import RequestTimeline from "@/components/RequestTimeline.vue";
import StatusBadge from "@/components/StatusBadge.vue";
import TeamOverlap from "@/components/TeamOverlap.vue";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { countDays, formatDates } from "@/dates";
import { downloadIcsFile } from "@/icsFile";
import { store } from "@/store";
import { useLoad } from "@/useLoad";

const props = defineProps<{ id: string }>();

const request = computed(() => store.state.requests.opened!);
const { isLoading, errorMessage, reload } = useLoad(() => store.dispatch("requests/open", Number(props.id)));

const user = store.state.auth.user!;
const isMine = computed(() => request.value.userId === user.id);
const canChange = computed(() => request.value.status === "pending" && isMine.value);
const canDecide = computed(() => request.value.status === "pending" && user.role === "validator");

// Back to the calendar's month or the list's filters, when the user came from there.
// Otherwise to "/", which leads to the right list for each role.
const lastPage = String(useRouter().options.history.state.back);
const cameFromCalendar = lastPage.startsWith("/calendar");
const previousPage = cameFromCalendar || lastPage.startsWith("/requests?") ? lastPage : "/";
</script>

<template>
  <RouterLink :to="previousPage" class="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
    <ChevronLeftIcon class="size-4" />
    {{ cameFromCalendar ? "Back to the calendar" : "Back to the list" }}
  </RouterLink>

  <LoadError v-if="errorMessage" class="mt-4" :message="errorMessage" @retry="reload" />
  <Skeleton v-else-if="isLoading" class="mt-4 h-72" />

  <div v-else class="mt-4 grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
    <article class="rounded-xl border bg-card p-5 sm:p-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h1 class="text-xl font-semibold tracking-tight">{{ formatDates(request) }}</h1>
        <StatusBadge :status="request.status" />
      </div>

      <dl class="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <dt class="text-sm text-muted-foreground">Requested by</dt>
          <dd>{{ request.user.name }}</dd>
        </div>
        <div>
          <dt class="text-sm text-muted-foreground">Vacation days, without weekends</dt>
          <dd>{{ countDays(request.workingDays) }}</dd>
        </div>
        <div class="sm:col-span-2">
          <dt class="text-sm text-muted-foreground">Reason</dt>
          <dd class="break-words whitespace-pre-line">{{ request.reason || "None given" }}</dd>
        </div>
        <div v-if="request.rejectionComment" class="rounded-lg bg-destructive/5 p-4 sm:col-span-2">
          <dt class="text-sm text-destructive">Why it was rejected</dt>
          <dd class="break-words whitespace-pre-line">{{ request.rejectionComment }}</dd>
        </div>
      </dl>

      <div v-if="canChange" class="mt-6 flex gap-3 border-t pt-5">
        <Button variant="outline" as-child>
          <RouterLink :to="`/requests/${request.id}/edit`">Edit</RouterLink>
        </Button>
        <CancelRequestButton :request-id="request.id" />
      </div>

      <div v-if="isMine && request.status === 'approved'" class="mt-6 border-t pt-5">
        <Button variant="outline" @click="downloadIcsFile(request)">
          <CalendarPlusIcon data-icon="inline-start" />
          Add to my calendar
        </Button>
      </div>

      <div v-if="canDecide" class="mt-6 flex flex-col gap-5 border-t pt-5">
        <TeamOverlap :start-date="request.startDate" :end-date="request.endDate" :requester-id="request.userId" />
        <RequestCost :request-id="request.id" :requester-name="request.user.name" />
        <DecisionButtons :request-id="request.id" @decided="reload" />
      </div>
    </article>

    <section class="rounded-xl border bg-card p-5 sm:p-6">
      <h2 class="mb-5 font-semibold">History</h2>
      <RequestTimeline :events="request.events" />
    </section>
  </div>
</template>
