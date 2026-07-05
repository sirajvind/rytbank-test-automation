import { faker } from '@faker-js/faker';

export interface PostPayload {
  title: string;
  body: string;
  userId: number;
}

export interface Post extends PostPayload {
  id: number;
}

export function buildPostPayload(): PostPayload {
  return {
    title: faker.lorem.sentence(),
    body: faker.lorem.paragraph(),
    userId: faker.number.int({ min: 1, max: 99999 }),
  };
}

export function buildPostPatch(): Pick<PostPayload, 'title'> {
  return {
    title: faker.lorem.sentence(),
  };
}

export const existingPostId = 1;
