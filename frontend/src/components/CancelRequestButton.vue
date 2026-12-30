<script setup lang="ts">
import { toast } from "vue-sonner";
import { getErrorMessage } from "@/api/client";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { store } from "@/store";

const props = defineProps<{ requestId: number }>();

async function cancelRequest() {
  try {
    await store.dispatch("requests/cancel", props.requestId);
    toast.success("Request cancelled");
  } catch (error) {
    toast.error(getErrorMessage(error));
  }
}
</script>

<template>
  <AlertDialog>
    <AlertDialogTrigger as-child>
      <Button variant="destructive">Cancel request</Button>
    </AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Cancel this request?</AlertDialogTitle>
        <AlertDialogDescription>It can't be reopened, but you can send a new one for the same dates.</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Keep it</AlertDialogCancel>
        <AlertDialogAction variant="destructive" @click="cancelRequest">Cancel request</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
