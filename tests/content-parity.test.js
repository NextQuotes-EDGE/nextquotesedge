import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { parseFrontmatter } from '../shared/frontmatter.js';

const dir = path.resolve(import.meta.dirname, '../src/content/projects');

describe('frontmatter parity across real content', () => {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.mdx'));

  it('every project file has a usable frontmatter block', () => {
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const raw = fs.readFileSync(path.join(dir, file), 'utf8');
      const { data, content } = parseFrontmatter(raw);
      expect(data.title, file).toBeTruthy();
      expect(data.summary, file).toBeTruthy();
      expect(typeof data.featured, file).toBe('boolean');
      expect(Array.isArray(data.techStack), file).toBe(true);
      expect(Array.isArray(data.categories), file).toBe(true);
      expect(Array.isArray(data.highlights), file).toBe(true);
      expect(content, file).toContain('## ');
    }
  });

  it('slug in frontmatter matches the file name', () => {
    for (const file of files) {
      const raw = fs.readFileSync(path.join(dir, file), 'utf8');
      const { data } = parseFrontmatter(raw);
      expect(data.slug, file).toBe(file.replace(/\.mdx$/, ''));
    }
  });
});