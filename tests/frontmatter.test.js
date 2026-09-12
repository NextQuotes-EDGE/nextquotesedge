import { describe, it, expect } from 'vitest';
import { parseFrontmatter } from '../shared/frontmatter.js';

describe('parseFrontmatter', () => {
  it('parses quoted strings, booleans, inline and block arrays', () => {
    const raw = `---
title: "NexQ Atlas"
slug: "nexq-atlas"
date: "2026-05-01"
summary: "A full-stack RAG platform — builds with colons: in the string, and commas, too."
featured: false
status: "Ongoing"
categories: ["Infrastructure"]
techStack: ["Next.js", "Express", "PostgreSQL"]
highlights:
  - "Hybrid vector + BM25 search"
  - "SSE streaming chat with citations"
---

## Introduction

Body content.
`;
    const { data, content } = parseFrontmatter(raw);

    expect(data.title).toBe('NexQ Atlas');
    expect(data.featured).toBe(false);
    expect(data.status).toBe('Ongoing');
    expect(data.categories).toEqual(['Infrastructure']);
    expect(data.techStack).toEqual(['Next.js', 'Express', 'PostgreSQL']);
    expect(data.highlights).toEqual(['Hybrid vector + BM25 search', 'SSE streaming chat with citations']);
    expect(content).toContain('## Introduction');
    expect(content).toContain('Body content.');
  });

  it('keeps colons and commas intact inside quoted scalars', () => {
    const { data } = parseFrontmatter(
      '---\ntitle: "A title: with, punctuation"\nslug: "a-title"\n---\n\nBody',
    );
    expect(data.title).toBe('A title: with, punctuation');
  });

  it('parses unquoted scalar values and numbers', () => {
    const { data } = parseFrontmatter(
      '---\nfeatured: true\ncompleted: 12\nstatus: Finished\ndate: 2026-05-01\n---\n\nBody',
    );
    expect(data.featured).toBe(true);
    expect(data.completed).toBe(12);
    expect(data.status).toBe('Finished');
    expect(data.date).toBe('2026-05-01');
  });

  it('handles block arrays with mixed quoting and inline empty arrays', () => {
    const { data } = parseFrontmatter(
      '---\nhighlights:\n  - "First"\n  - Second\ntags: []\n---\n\nBody',
    );
    expect(data.highlights).toEqual(['First', 'Second']);
    expect(data.tags).toEqual([]);
  });

  it('handles single-quoted strings and escaped double quotes', () => {
    const { data } = parseFrontmatter(
      '---\ntitle: \'Single "quoted" title\'\nslug: "escaped \\"quote\\""\n---\n\nBody',
    );
    expect(data.title).toBe('Single "quoted" title');
    expect(data.slug).toBe('escaped "quote"');
  });

  it('returns empty data and full text when there is no frontmatter', () => {
    const { data, content } = parseFrontmatter('Just content, no metadata.');
    expect(data).toEqual({});
    expect(content).toBe('Just content, no metadata.');
  });

  it('ignores markdown bullets in the body (after the closing delimiter)', () => {
    const { content, data } = parseFrontmatter(
      '---\nslug: "s"\n---\n\n- **not frontmatter**\n- also not frontmatter',
    );
    expect(data.slug).toBe('s');
    expect(content).toContain('- **not frontmatter**');
  });
});