<script setup lang="ts">
import { ref } from "vue";
import { toast } from "vue-sonner";
import { getErrorMessage } from "@/api/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { store } from "@/store";

const props = defineProps<{ requestId: number }>();
const emit = defineEmits<{ rejected: [] }>();

const isOpen = ref(false);
const comment = ref("");
const errorMessage = ref("");
const isSaving = ref(false);

async function reject() {
  isSaving.value = true;
  errorMessage.value = "";
  try {
    // The backend refuses an empty comment, and its message is shown under the field.
    await store.dispatch("requests/reject", { id: props.requestId, comment: comment.value });
    isOpen.value = false;
    toast.success("Request rejected");
    emit("rejected");
  } catch (error) {
    errorMessage.value = getErrorMessage(error);
  } finally {
    isSaving.value = false;
  }
}
</script>

<template>
  <Dialog v-model:open="isOpen">
    <DialogTrigger as-child>
      <Button variant="destructive">Reject</Button>
    </DialogTrigger>
    <DialogContent>
      <form class="contents" @submit.prevent="reject">
        <DialogHeader>
          <DialogTitle>Reject this request?</DialogTitle>
          <DialogDescription>The requester will see your comment. This can't be undone.</DialogDescription>
        </DialogHeader>
        <Field :data-invalid="errorMessage !== ''">
          <FieldLabel for="comment">Why are you rejecting it?</FieldLabel>
          <Textarea id="comment" v-model="comment" :aria-invalid="errorMessage !== ''" />
          <FieldError v-if="errorMessage">{{ errorMessage }}</FieldError>
        </Field>
        <DialogFooter>
          <Button type="button" variant="outline" @click="isOpen = false">Go back</Button>
          <Button type="submit" variant="destructive" :disabled="isSaving">
            <Spinner v-if="isSaving" data-icon="inline-start" />
            Reject request
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
