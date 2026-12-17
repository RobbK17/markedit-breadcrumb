import { Compartment } from '@codemirror/state';
import { MarkEdit } from 'markedit-api';
import { headingBreadcrumb } from './src/breadcrumb';
import { breadcrumbTheme } from './src/theme';

const visibility = new Compartment();
let shown = true;

MarkEdit.addExtension([
  breadcrumbTheme,
  visibility.of(headingBreadcrumb),
]);

MarkEdit.onEditorReady((view) => {
  if (!shown) {
    view.dispatch({ effects: visibility.reconfigure([]) });
  }
});

MarkEdit.addMainMenuItem({
  title: 'Heading Breadcrumb',
  state: () => ({ isSelected: shown }),
  action: () => {
    shown = !shown;
    const view = MarkEdit.editorView;
    if (!view) return;
    view.dispatch({
      effects: visibility.reconfigure(shown ? headingBreadcrumb : []),
    });
  },
});
