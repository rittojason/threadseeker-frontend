<template>
  <div
    class="circular-progress-container"
    :style="{ width: `${size}px`, height: `${size}px` }"
  >
    <svg
      :width="size"
      :height="size"
      viewBox="0 0 100 100"
    >
      <!-- Background circle -->
      <circle
        cx="50"
        cy="50"
        :r="radius"
        :stroke="backgroundColor"
        :stroke-width="strokeWidth"
        fill="none"
      />

      <!-- Progress circle -->
      <circle
        cx="50"
        cy="50"
        :r="radius"
        :stroke="color"
        :stroke-width="strokeWidth"
        fill="none"
        :stroke-dasharray="circumference"
        :stroke-dashoffset="dashOffset"
        stroke-linecap="round"
        transform="rotate(-90 50 50)"
      />

      <!-- Text in the middle (optional) -->
      <text
        v-if="showText"
        x="50"
        y="50"
        text-anchor="middle"
        dominant-baseline="middle"
        :font-size="textSize"
        :fill="textColor"
      >
        {{ Math.round(progress) }}%
      </text>
    </svg>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  progress: {
    type: Number,
    default: 0,
    validator: value => value >= 0 && value <= 100
  },
  size: {
    type: Number,
    default: 120
  },
  strokeWidth: {
    type: Number,
    default: 8
  },
  color: {
    type: String,
    default: "#333333" // gray
  },
  backgroundColor: {
    type: String,
    default: "#e6e6e6"
  },
  showText: {
    type: Boolean,
    default: true
  },
  textColor: {
    type: String,
    default: "#333333"
  }
});

// Calculate radius (accounting for stroke width)
const radius = computed(() => 50 - (props.strokeWidth / 2));

// Calculate circumference
const circumference = computed(() => 2 * Math.PI * radius.value);

// Calculate the dash offset based on progress
const dashOffset = computed(() => {
  return circumference.value * (1 - props.progress / 100);
});

// Calculate text size based on circle size
const textSize = computed(() => props.size / 5);
</script>

<style scoped>
.circular-progress-container {
  position: relative;
}

circle {
  transition: stroke-dashoffset 0.3s ease;
}
</style>
