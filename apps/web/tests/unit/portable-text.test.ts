import { describe, expect, it } from 'vitest';
import { portableTextToHtml } from '../../src/lib/portable-text';

const span = (text: string, marks: string[] = [], key = Math.random().toString(36).slice(2)) => ({
  _type: 'span' as const,
  _key: key,
  text,
  marks,
});

describe('portableTextToHtml', () => {
  it('renders paragraphs and escapes text', () => {
    const html = portableTextToHtml([
      { _type: 'block', _key: 'a', style: 'normal', markDefs: [], children: [span('Hi <b> & co')] },
    ]);
    expect(html).toBe('<p>Hi &lt;b&gt; &amp; co</p>');
  });

  it('renders decorators and links, external links get rel/target', () => {
    const html = portableTextToHtml([
      {
        _type: 'block',
        _key: 'a',
        style: 'normal',
        markDefs: [
          { _type: 'link', _key: 'l1', href: 'https://example.com/x' },
          { _type: 'link', _key: 'l2', href: '/contact-us/' },
        ],
        children: [span('bold', ['strong']), span(' '), span('ext', ['l1']), span(' '), span('int', ['l2', 'em'])],
      },
    ]);
    expect(html).toContain('<strong>bold</strong>');
    expect(html).toContain('<a href="https://example.com/x" rel="noopener noreferrer" target="_blank">ext</a>');
    expect(html).toMatch(/<a href="\/contact-us\/"><em>int<\/em><\/a>|<em><a href="\/contact-us\/">int<\/a><\/em>/);
  });

  it('groups list items into ul/ol and renders headings', () => {
    const html = portableTextToHtml([
      { _type: 'block', _key: 'h', style: 'h3', markDefs: [], children: [span('Title')] },
      { _type: 'block', _key: 'a', style: 'normal', listItem: 'bullet', level: 1, markDefs: [], children: [span('one')] },
      { _type: 'block', _key: 'b', style: 'normal', listItem: 'bullet', level: 1, markDefs: [], children: [span('two')] },
      { _type: 'block', _key: 'c', style: 'normal', listItem: 'number', level: 1, markDefs: [], children: [span('first')] },
    ]);
    expect(html).toBe('<h3>Title</h3><ul><li>one</li><li>two</li></ul><ol><li>first</li></ol>');
  });

  it('drops unsafe hrefs and returns empty string for empty input', () => {
    const html = portableTextToHtml([
      {
        _type: 'block',
        _key: 'a',
        style: 'normal',
        markDefs: [{ _type: 'link', _key: 'l', href: 'javascript:alert(1)' }],
        children: [span('x', ['l'])],
      },
    ]);
    expect(html).toBe('<p>x</p>');
    expect(portableTextToHtml(null)).toBe('');
    expect(portableTextToHtml([])).toBe('');
  });
});
