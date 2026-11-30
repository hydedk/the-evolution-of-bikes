import { stories, type StoryMeta } from './stories';
import { germanHomeStory } from './germanHomeStories';
import copy from './germanStoryTeasers.json';

// Archive metadata only. Keep the original publication selection and relations.
export function germanArchiveStory(story: StoryMeta): StoryMeta {
  const translation = copy[story.slug as keyof typeof copy];
  return translation ? {
    ...story, ...translation,
    year: story.year.replace(/(\d{4})’erne/g, '$1er-Jahre').replace(/i dag/g, 'heute').replace(/^Ca\./, 'ca.'),
  } : germanHomeStory(story);
}

export const germanStories = stories.map(germanArchiveStory);
