import { experimental_createIslandRoute } from '@tinacms/astro/experimental';
import { islands } from '../islands';

export const prerender = false;
export const ALL = experimental_createIslandRoute(islands);
