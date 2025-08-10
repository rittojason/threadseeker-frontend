import FetchFactory from "../factory";
import type { UserResponse, TaskResponse, ReportResponse, EventResponse, EventCountsResponse } from "@/types/threads";
import type { TabValue } from "@/types/tabs";

class ThreadsModule extends FetchFactory<UserResponse | TaskResponse | ReportResponse | EventCountsResponse | EventResponse> {
  private USER_RESOURCE = "/threads/user";
  private TASK_RESOURCE = "/threads/task";
  private REPORT_RESOURCE = "/threads/report";
  private EVENT_RESOURCE = "/threads/event";
  public user = {
    search: async (username: string): Promise<UserResponse> => {
      return this.call("GET", `${this.USER_RESOURCE}/${username}`);
    }
  };

  public task = {
    status: async (taskId: string): Promise<TaskResponse> => {
      return this.call("GET", `${this.TASK_RESOURCE}/status/${taskId}`);
    }
  };

  public report = {
    get: async (reportId: string): Promise<ReportResponse> => {
      return this.call("GET", `${this.REPORT_RESOURCE}/${reportId}`);
    }
  };

  public event = {
    search: async (eventName: string, options: {
      cursor?: string;
      limit?: number;
      type?: TabValue;
      search?: string;
    }): Promise<EventResponse> => {
      return this.call("GET", `${this.EVENT_RESOURCE}/${eventName}`, undefined, {
        query: {
          cursor: options.cursor,
          limit: options.limit,
          type: options.type,
          search: options.search
        }
      });
    },

    getCounts: async (eventName: string): Promise<EventCountsResponse> => {
      return this.call("GET", `${this.EVENT_RESOURCE}/${eventName}/counts`);
    }
  };
}

export default ThreadsModule;
