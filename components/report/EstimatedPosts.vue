<template>
  <div class="space-y-4">
    <div class="flex items-center justify-start gap-1.5">
      <h3 class="text-xl font-bold">
        {{ $t('report.estimated_posts.title') }}
      </h3>
      <span class="text-sm text-gray-500">
        (beta)
      </span>
      <Popover>
        <PopoverTrigger>
          <Info class="size-4" />
        </PopoverTrigger>
        <PopoverContent align="start">
          {{ $t('report.estimated_posts.beta_description') }}
        </PopoverContent>
      </Popover>
    </div>
    <ReportInfoGrid>
      <ReportInfoBlock
        :icon="CalendarDays"
        :title="$t('report.estimated_posts.all')"
        :text="displayAll + '+ ' + $t('report.estimated_posts.unit')"
      />
      <ReportInfoBlock
        :icon="Calendar"
        :title="$t('report.estimated_posts.past_week')"
        :text="displayPastWeek + '+ ' + $t('report.estimated_posts.unit')"
      />
    </ReportInfoGrid>
  </div>
</template>

<script setup lang="ts">
import { CalendarDays, Calendar, Info } from "lucide-vue-next";

const props = defineProps<{
  allCount: number | null;
  pastWeekCount: number | null;
}>();

const formatPostCount = (count: number | null) => {
  return count ? `${count}` : "--";
};

const displayAll = computed(() => {
  return formatPostCount(props.allCount);
});

const displayPastWeek = computed(() => {
  return formatPostCount(props.pastWeekCount);
});
</script>
