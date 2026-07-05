import type { APIRequestContext, APIResponse } from '@playwright/test';

import type { PostPayload } from '@/data/posts';

export class PostsClient {
  constructor(private readonly request: APIRequestContext) {}

  async create(payload: PostPayload): Promise<APIResponse> {
    return this.request.post('/posts', { data: payload });
  }

  async getById(id: number): Promise<APIResponse> {
    return this.request.get(`/posts/${id}`);
  }

  async patch(id: number, partial: Partial<PostPayload>): Promise<APIResponse> {
    return this.request.patch(`/posts/${id}`, { data: partial });
  }

  async delete(id: number): Promise<APIResponse> {
    return this.request.delete(`/posts/${id}`);
  }
}
