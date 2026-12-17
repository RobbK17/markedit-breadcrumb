import { EditorView } from '@codemirror/view';

export const breadcrumbTheme = EditorView.baseTheme({
  '&light .cm-panels-top:has(.cm-breadcrumb:not([hidden]))': {
    backgroundColor: '#f3f3f3',
    borderBottom: '1px solid #e5e5e5',
  },
  '&dark .cm-panels-top:has(.cm-breadcrumb:not([hidden]))': {
    backgroundColor: '#181818',
    borderBottom: '1px solid #2b2b2b',
  },
  '.cm-breadcrumb': {
    display: 'flex',
    alignItems: 'center',
    boxSizing: 'border-box',
    height: '22px',
    padding: '0 8px',
    overflow: 'hidden',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    fontSize: '12px',
    lineHeight: '22px',
    userSelect: 'none',
  },
  '.cm-breadcrumb[hidden]': {
    display: 'none',
  },
  '&light .cm-breadcrumb': {
    color: '#3b3b3b',
    backgroundColor: '#f3f3f3',
  },
  '&dark .cm-breadcrumb': {
    color: '#cccccc',
    backgroundColor: '#181818',
  },
  '.cm-breadcrumb-sep': {
    flexShrink: '0',
    padding: '0 5px',
    opacity: '0.45',
  },
  '.cm-breadcrumb-item': {
    appearance: 'none',
    minWidth: '0',
    maxWidth: '240px',
    margin: '0',
    padding: '0 4px',
    border: '0',
    borderRadius: '3px',
    background: 'transparent',
    color: 'inherit',
    font: 'inherit',
    lineHeight: '18px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    cursor: 'pointer',
  },
  '.cm-breadcrumb-item.current': {
    fontWeight: '600',
  },
  '&light .cm-breadcrumb-item:hover': {
    backgroundColor: '#e8e8e8',
  },
  '&dark .cm-breadcrumb-item:hover': {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  '.cm-breadcrumb-item:focus-visible': {
    outline: '1px solid #007acc',
    outlineOffset: '-2px',
  },
});
