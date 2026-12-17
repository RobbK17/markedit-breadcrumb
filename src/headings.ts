export type SourceLine = {
  text: string;
  from: number;
  number: number;
};

export type Heading = {
  level: number;
  text: string;
  line: number;
  from: number;
};

const ATX = /^ {0,3}(#{1,6})(?:[ \t]+(.*))?$/;
const SETEXT = /^ {0,3}(=+|-+)[ \t]*$/;
const FENCE = /^ {0,3}(`{3,}|~{3,})/;
const FRONT_MATTER = /^---[ \t]*$/;

function atxText(raw: string | undefined): string {
  if (!raw) return '';
  return raw.replace(/[ \t]+#+\s*$/, '').trim();
}

function fenceOpen(text: string): { char: string; length: number } | null {
  const match = FENCE.exec(text);
  if (!match) return null;
  return { char: match[1][0], length: match[1].length };
}

function fenceCloses(text: string, fence: { char: string; length: number }): boolean {
  const match = FENCE.exec(text);
  if (!match) return false;
  return match[1][0] === fence.char && match[1].length >= fence.length && /^[ \t]*$/.test(text.slice(match[0].length));
}

export function collectHeadings(lines: readonly SourceLine[]): Heading[] {
  const headings: Heading[] = [];
  let index = 0;
  if (lines.length > 0 && FRONT_MATTER.test(lines[0].text)) {
    index = 1;
    while (index < lines.length && !FRONT_MATTER.test(lines[index].text)) index += 1;
    index += 1;
  }

  let fence: { char: string; length: number } | null = null;
  let previous: SourceLine | null = null;

  for (; index < lines.length; index += 1) {
    const line = lines[index];
    if (fence) {
      if (fenceCloses(line.text, fence)) fence = null;
      previous = null;
      continue;
    }

    const opened = fenceOpen(line.text);
    if (opened) {
      fence = opened;
      previous = null;
      continue;
    }

    const atx = ATX.exec(line.text);
    if (atx) {
      const text = atxText(atx[2]);
      if (text) {
        headings.push({
          level: atx[1].length,
          text,
          line: line.number,
          from: line.from,
        });
      }
      previous = null;
      continue;
    }

    const setext = SETEXT.exec(line.text);
    if (setext && previous && previous.text.trim()) {
      headings.push({
        level: setext[1].startsWith('=') ? 1 : 2,
        text: previous.text.trim(),
        line: previous.number,
        from: previous.from,
      });
      previous = null;
      continue;
    }

    previous = line.text.trim() ? line : null;
  }

  return headings;
}

/** Headings that contain `caretLine`, from the outermost heading inward. */
export function breadcrumbAt(headings: readonly Heading[], caretLine: number): Heading[] {
  const path: Heading[] = [];
  for (const heading of headings) {
    if (heading.line > caretLine) break;
    while (path.length > 0 && path[path.length - 1].level >= heading.level) path.pop();
    path.push(heading);
  }
  return path;
}

export function linesFromText(text: string): SourceLine[] {
  const parts = text.split('\n');
  const lines: SourceLine[] = [];
  let from = 0;
  for (let index = 0; index < parts.length; index += 1) {
    lines.push({ text: parts[index], from, number: index + 1 });
    from += parts[index].length + 1;
  }
  return lines;
}
