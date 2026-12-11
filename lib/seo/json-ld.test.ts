import { describe, expect, it } from 'vitest';
import { vi } from '@/lib/copy/vi';
import { jsonLdString, landingJsonLd } from './json-ld';

describe('jsonLdString', () => {
  it('escapes "<" so a value cannot close the script tag', () => {
    const out = jsonLdString({ a: '</script><b>' });
    expect(out).not.toContain('<');
    expect(JSON.parse(out).a).toBe('</script><b>');
  });
});

describe('landingJsonLd', () => {
  const graph = landingJsonLd()['@graph'];
  it('describes the site, the free course and the FAQ shown on the page', () => {
    expect(graph.map((n) => n['@type'])).toEqual(['WebSite', 'Course', 'FAQPage']);
    const faq = graph[2] as { mainEntity: { name: string }[] };
    expect(faq.mainEntity.map((q) => q.name)).toEqual(vi.landing.faq.map((f) => f.q));
  });
});
