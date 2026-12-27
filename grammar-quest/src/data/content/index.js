import { VOCAB1_CONTENT } from './vocab1.js';
import { VOCAB2_CONTENT } from './vocab2.js';
import { VERBS_CONTENT } from './verbs.js';
import { SYNTAX_CONTENT } from './syntax.js';

export const TOPIC_CONTENT = {
  ...VOCAB1_CONTENT,
  ...VOCAB2_CONTENT,
  ...VERBS_CONTENT,
  ...SYNTAX_CONTENT,
};

export function getTopicContentBySlug(slug) {
  return TOPIC_CONTENT[slug] || null;
}
