<script setup lang="ts">
import { ChevronDownIcon, LogOutIcon } from "@lucide/vue";
import { computed } from "vue";
import PersonAvatar from "@/components/PersonAvatar.vue";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logOut } from "@/session";
import { store } from "@/store";

const user = computed(() => store.state.auth.user!);
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button variant="ghost" class="-mr-2 h-10 pl-1.5!">
        <PersonAvatar :name="user.name" class="size-7" />
        {{ user.name }}
        <ChevronDownIcon data-icon="inline-end" class="text-muted-foreground" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" class="w-56">
      <DropdownMenuLabel>
        <p class="text-sm text-foreground">{{ user.email }}</p>
        <p class="font-normal capitalize">{{ user.role }}</p>
      </DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DropdownMenuItem @select="logOut">
          <LogOutIcon />
          Log out
        </DropdownMenuItem>
      </DropdownMenuGroup>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
