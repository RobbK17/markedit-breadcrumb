import { EditorSelection, EditorState, type Extension } from '@codemirror/state';
import { EditorView, showPanel, type Panel } from '@codemirror/view';
import { breadcrumbAt, collectHeadings, headingCollectDelay, type Heading, type SourceLine } from './headings';

function sourceLines(state: EditorState): SourceLine[] {
  const lines: SourceLine[] = [];
  for (let number = 1; number <= state.doc.lines; number += 1) {
    const line = state.doc.line(number);
    lines.push({ text: line.text, from: line.from, number: line.number });
  }
  return lines;
}

function samePath(left: readonly Heading[], right: readonly Heading[]): boolean {
  if (left.length !== right.length) return false;
  return left.every((heading, index) => heading.from === right[index].from && heading.text === right[index].text);
}

function breadcrumbPanel(view: EditorView): Panel {
  const dom = document.createElement('nav');
  dom.className = 'cm-breadcrumb';
  dom.setAttribute('aria-label', 'Heading path');

  let renderedDoc: EditorState['doc'] | null = null;
  let collectedDoc: EditorState['doc'] | null = null;
  let cached: Heading[] = [];
  let shown: Heading[] = [];
  let headingTimer: number | undefined;
  let disposed = false;

  const clearHeadingTimer = () => {
    if (headingTimer === undefined) return;
    window.clearTimeout(headingTimer);
    headingTimer = undefined;
  };

  const collectNow = (state: EditorState) => {
    collectedDoc = state.doc;
    cached = collectHeadings(sourceLines(state));
  };

  const scheduleCollect = (docChanged: boolean) => {
    const state = view.state;
    if (collectedDoc === state.doc) {
      clearHeadingTimer();
      return;
    }
    if (!docChanged && headingTimer !== undefined) return;

    const delay = collectedDoc == null ? 0 : headingCollectDelay(state.doc.length);
    if (delay === 0) {
      clearHeadingTimer();
      collectNow(state);
      return;
    }

    clearHeadingTimer();
    headingTimer = window.setTimeout(() => {
      headingTimer = undefined;
      if (disposed) return;
      collectNow(view.state);
      if (render()) view.requestMeasure();
    }, delay);
  };

  const render = (): boolean => {
    const state = view.state;
    const docChanged = renderedDoc !== state.doc;
    renderedDoc = state.doc;
    scheduleCollect(docChanged);
    const caretLine = state.doc.lineAt(state.selection.main.head).number;
    const path = breadcrumbAt(cached, caretLine);
    const wasHidden = dom.hidden;
    dom.hidden = path.length === 0;
    if (samePath(shown, path)) return wasHidden !== dom.hidden;

    shown = path;
    dom.replaceChildren();
    path.forEach((heading, index) => {
      if (index > 0) {
        const separator = document.createElement('span');
        separator.className = 'cm-breadcrumb-sep';
        separator.textContent = '/';
        separator.setAttribute('aria-hidden', 'true');
        dom.append(separator);
      }

      const button = document.createElement('button');
      button.type = 'button';
      button.className = index === path.length - 1 ? 'cm-breadcrumb-item current' : 'cm-breadcrumb-item';
      button.textContent = heading.text;
      button.title = heading.text;
      button.addEventListener('click', () => {
        view.dispatch({
          selection: EditorSelection.cursor(heading.from),
          scrollIntoView: true,
        });
        view.focus();
      });
      dom.append(button);
    });
    return true;
  };

  render();

  return {
    dom,
    top: true,
    update() {
      if (render()) view.requestMeasure();
    },
    destroy() {
      disposed = true;
      clearHeadingTimer();
    },
  };
}

export const headingBreadcrumb: Extension = showPanel.of(breadcrumbPanel);
