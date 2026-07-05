import { buildPostPatch, buildPostPayload, existingPostId, type Post } from '@/data/posts';
import { expect, test } from '@/fixtures/test.fixtures';

test.describe('JSONPlaceholder /posts CRUD', () => {
  test.describe.configure({ mode: 'serial' });

  const newPost = buildPostPayload();
  const patchedTitle = buildPostPatch();

  let createdPost: Post;
  let existingPost: Post;

  test(
    'CREATE — POST a new post with own data and verify the created data matches',
    { tag: ['@smoke', '@regression'] },
    async ({ postsClient }) => {
      const response = await postsClient.create(newPost);

      expect(response.status()).toBe(201);
      expect(response.headers()['content-type']).toContain('application/json');

      createdPost = (await response.json()) as Post;
      expect(createdPost.title).toBe(newPost.title);
      expect(createdPost.body).toBe(newPost.body);
      expect(createdPost.userId).toBe(newPost.userId);
      expect(createdPost.id).toBeGreaterThan(0);
    },
  );

  test(
    'READ — GET the post and verify the response data',
    { tag: ['@smoke', '@regression'] },
    async ({ postsClient }) => {
      const response = await postsClient.getById(existingPostId);

      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('application/json');

      existingPost = (await response.json()) as Post;
      expect(existingPost).toEqual({
        id: existingPostId,
        userId: expect.any(Number),
        title: expect.any(String),
        body: expect.any(String),
      });
    },
  );

  test(
    'UPDATE — PATCH the post to modify the title',
    { tag: ['@smoke', '@regression'] },
    async ({ postsClient }) => {
      const response = await postsClient.patch(existingPostId, patchedTitle);

      expect(response.status()).toBe(200);
      const updated: Post = (await response.json()) as Post;

      expect(updated.title).toBe(patchedTitle.title);
      expect(updated.body).toBe(existingPost.body);
      expect(updated.userId).toBe(existingPost.userId);
      expect(updated.id).toBe(existingPostId);
    },
  );

  test(
    'VERIFY UPDATE — GET the post again and verify unchanged fields remain the same',
    { tag: ['@regression'] },
    async ({ postsClient }) => {
      const response = await postsClient.getById(existingPostId);

      expect(response.status()).toBe(200);
      const post: Post = (await response.json()) as Post;

      expect(post.body).toBe(existingPost.body);
      expect(post.userId).toBe(existingPost.userId);
      expect(post.id).toBe(existingPostId);
    },
  );

  test(
    'DELETE — DELETE the post using the created id',
    { tag: ['@smoke', '@regression'] },
    async ({ postsClient }) => {
      const response = await postsClient.delete(createdPost.id);

      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual({});
    },
  );

  test(
    'VERIFY DELETION — GET the deleted post returns 404',
    { tag: ['@smoke', '@regression'] },
    async ({ postsClient }) => {
      const response = await postsClient.getById(createdPost.id);

      expect(response.status()).toBe(404);
      expect(await response.json()).toEqual({});
    },
  );
});
