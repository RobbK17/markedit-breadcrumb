import assert from 'node:assert/strict';
import { test } from 'node:test';
import { breadcrumbAt, collectHeadings, headingCollectDelay, linesFromText } from './headings.ts';

function headingsIn(text: string) {
  return collectHeadings(linesFromText(text));
}

function pathLabels(text: string, caretLine: number): string[] {
  return breadcrumbAt(headingsIn(text), caretLine).map(heading => heading.text);
}

test('reads ATX headings and ignores hashes without a space', () => {
  const found = headingsIn('# Notes\n## Draft\n#not a heading\n### Open questions ##');
  assert.deepEqual(found.map(heading => [heading.level, heading.text]), [
    [1, 'Notes'],
    [2, 'Draft'],
    [3, 'Open questions'],
  ]);
});

test('skips headings inside fenced code and YAML front matter', () => {
  const text = [
    '---',
    'title: Hidden',
    '---',
    '',
    '# Visible',
    '```',
    '# Inside code',
    '```',
    '## After',
  ].join('\n');
  assert.deepEqual(headingsIn(text).map(heading => heading.text), ['Visible', 'After']);
});

test('a leading thematic break does not hide later headings', () => {
  assert.deepEqual(headingsIn('---\n\n# Visible\n## After').map(heading => heading.text), ['Visible', 'After']);
  assert.deepEqual(headingsIn('---\n# Visible\n\n---\n## After').map(heading => heading.text), ['Visible', 'After']);
  assert.deepEqual(headingsIn('---\ntitle: Hidden\n# Still in front matter\n---\n# Visible').map(heading => heading.text), ['Visible']);
});

test('large documents wait before scanning again', () => {
  assert.equal(headingCollectDelay(0), 0);
  assert.equal(headingCollectDelay(50_000), 0);
  assert.equal(headingCollectDelay(50_001), 250);
});

test('reads setext headings and leaves a lone rule alone', () => {
  const found = headingsIn('Notes\n====\n\n---\n\nDraft\n---');
  assert.deepEqual(found.map(heading => [heading.level, heading.text]), [
    [1, 'Notes'],
    [2, 'Draft'],
  ]);
});

test('builds the path to the caret and drops deeper headings when a sibling starts', () => {
  const text = '# Notes\n\n## Draft\n\n### Open questions\n\nbody\n\n## Next';
  assert.deepEqual(pathLabels(text, 1), ['Notes']);
  assert.deepEqual(pathLabels(text, 5), ['Notes', 'Draft', 'Open questions']);
  assert.deepEqual(pathLabels(text, 7), ['Notes', 'Draft', 'Open questions']);
  assert.deepEqual(pathLabels(text, 9), ['Notes', 'Next']);
  assert.deepEqual(pathLabels('# Later\n', 1), ['Later']);
  assert.deepEqual(pathLabels('intro\n\n# Later\n', 1), []);
});
