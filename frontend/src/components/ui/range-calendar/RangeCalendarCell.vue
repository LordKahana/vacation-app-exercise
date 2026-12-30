<script lang="ts" setup>
import type { RangeCalendarCellProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { cn } from 'cn'
import { RangeCalendarCell, useForwardProps } from 'reka-ui'

const props = defineProps<RangeCalendarCellProps & { class?: HTMLAttributes['class'] }>()

const delegatedProps = reactiveOmit(props, 'class')

const forwardedProps = useForwardProps(delegatedProps)
</script>

<template>
  <RangeCalendarCell
    data-slot="range-calendar-cell"
    :class="cn('relative p-0 text-center text-sm focus-within:relative focus-within:z-20 [&:has([data-selected]:not([data-outside-view]))]:bg-secondary [&:has([data-highlighted]:not([data-outside-view]))]:bg-secondary first:[&:has([data-selected])]:rounded-l-lg last:[&:has([data-selected])]:rounded-r-lg [&:has([data-selected][data-selection-end])]:rounded-r-lg [&:has([data-selected][data-selection-start])]:rounded-l-lg', props.class)"
    v-bind="forwardedProps"
  >
    <slot />
  </RangeCalendarCell>
</template>
