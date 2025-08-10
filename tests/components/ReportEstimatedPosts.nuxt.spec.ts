import { mountSuspended, mockNuxtImport } from "@nuxt/test-utils/runtime";
import { describe, it, expect, beforeEach } from "vitest";
import { getGlobalMocks } from "../test-utils";
import ReportEstimatedPosts from "@/components/report/EstimatedPosts.vue";

beforeEach(() => {
  // Mock `useI18n`
  mockNuxtImport("useI18n", () => {
    return () => ({
      t: (msg: string) => msg
    });
  });
});

describe("ReportEstimatedPosts", () => {
  const mockReport = {
    estimated_post_data: {
      all: 100,
      past_week: 50
    }
  };
  it("can mount correctly", async () => {
    const component = await mountSuspended(ReportEstimatedPosts, {
      props: {
        allCount: mockReport.estimated_post_data.all,
        pastWeekCount: mockReport.estimated_post_data.past_week
      },
      global: getGlobalMocks()
    });

    expect(component.exists()).toBe(true);

    expect(component.text()).toContain("report.estimated_posts.title");
    expect(component.text()).toContain("report.estimated_posts.all");
    expect(component.text()).toContain("report.estimated_posts.past_week");

    expect(component.text()).toContain("100");
    expect(component.text()).toContain("50");
  });

  it("can render when null", async () => {
    const component = await mountSuspended(ReportEstimatedPosts, {
      props: {
        allCount: null,
        pastWeekCount: null
      },
      global: getGlobalMocks()
    });

    expect(component.exists()).toBe(true);

    expect(component.text()).toContain("--");
    expect(component.text()).toContain("--");
  });
});
