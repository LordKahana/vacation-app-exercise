<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { toast } from "vue-sonner";
import { getErrorMessage } from "@/api/client";
import BalancePreview from "@/components/BalancePreview.vue";
import LoadError from "@/components/LoadError.vue";
import TeamOverlap from "@/components/TeamOverlap.vue";
import VacationDatePicker from "@/components/VacationDatePicker.vue";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/dates";
import { store } from "@/store";
import { useLoad } from "@/useLoad";

// With an id this page edits that request, without one it creates a new request.
const props = defineProps<{ id?: string }>();
const editedRequestId = props.id ? Number(props.id) : undefined;
const previousPage = editedRequestId ? `/requests/${editedRequestId}` : "/requests/mine";

const router = useRouter();

const startDate = ref("");
const endDate = ref("");
const reason = ref("");
const isSaving = ref(false);
const saveError = ref("");

const { isLoading, errorMessage, reload } = useLoad(async () => {
  await store.dispatch("requests/loadMine");
  if (!editedRequestId) return;

  await store.dispatch("requests/open", editedRequestId);
  const request = store.state.requests.opened!;
  startDate.value = request.startDate;
  endDate.value = request.endDate;
  reason.value = request.reason ?? "";
});

const hasDates = computed(() => startDate.value !== "" && endDate.value !== "");

const takenDates = computed(() =>
  store.state.requests.mine.filter(
    ({ id, status }) => id !== editedRequestId && (status === "pending" || status === "approved"),
  ),
);

async function save() {
  isSaving.value = true;
  saveError.value = "";
  const form = { startDate: startDate.value, endDate: endDate.value, reason: reason.value };
  try {
    if (editedRequestId) await store.dispatch("requests/edit", { id: editedRequestId, ...form });
    else await store.dispatch("requests/create", form);
    toast.success(editedRequestId ? "Changes saved" : "Request sent");
    await router.push(previousPage);
  } catch (error) {
    saveError.value = getErrorMessage(error);
  } finally {
    isSaving.value = false;
  }
}
</script>

<template>
  <h1 class="text-2xl font-semibold tracking-tight">{{ editedRequestId ? "Edit request" : "Request vacation" }}</h1>

  <LoadError v-if="errorMessage" class="mt-6" :message="errorMessage" @retry="reload" />
  <Skeleton v-else-if="isLoading" class="mt-6 h-96" />

  <form v-else class="mt-6 grid items-start gap-6 lg:grid-cols-[auto_1fr]" @submit.prevent="save">
    <section class="rounded-xl border bg-card p-3 sm:p-5">
      <p class="px-3 text-sm text-muted-foreground">Pick your first day, then your last. For one day, pick it twice.</p>
      <VacationDatePicker v-model:start-date="startDate" v-model:end-date="endDate" :taken-dates="takenDates" />
      <p v-if="takenDates.length > 0" class="px-3 text-sm text-muted-foreground">
        Crossed-out days are already in one of your requests.
      </p>
    </section>

    <section class="flex flex-col gap-6 rounded-xl border bg-card p-5">
      <dl class="grid grid-cols-2 gap-4" aria-live="polite">
        <div>
          <dt class="text-sm text-muted-foreground">First day</dt>
          <dd class="font-semibold">{{ startDate ? formatDate(startDate) : "Not picked yet" }}</dd>
        </div>
        <div>
          <dt class="text-sm text-muted-foreground">Last day</dt>
          <dd class="font-semibold">{{ endDate ? formatDate(endDate) : "Not picked yet" }}</dd>
        </div>
      </dl>

      <!-- The key makes Vue start these two from scratch when the dates change, so they load again. -->
      <template v-if="hasDates">
        <BalancePreview
          :key="`${startDate} ${endDate}`"
          :start-date="startDate"
          :end-date="endDate"
          :edited-request-id="editedRequestId"
        />
        <TeamOverlap
          :key="`${startDate} ${endDate}`"
          :start-date="startDate"
          :end-date="endDate"
          :requester-id="store.state.auth.user!.id"
        />
      </template>

      <Field>
        <FieldLabel for="reason">Reason (optional)</FieldLabel>
        <Textarea id="reason" v-model="reason" maxlength="500" />
      </Field>

      <Alert v-if="saveError" variant="destructive">
        <AlertDescription>{{ saveError }}</AlertDescription>
      </Alert>

      <div class="flex gap-3">
        <Button type="submit" :disabled="!hasDates || isSaving">
          <Spinner v-if="isSaving" data-icon="inline-start" />
          {{ editedRequestId ? "Save changes" : "Send request" }}
        </Button>
        <Button variant="ghost" as-child>
          <RouterLink :to="previousPage">Go back</RouterLink>
        </Button>
      </div>
    </section>
  </form>
</template>
