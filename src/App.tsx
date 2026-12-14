import { useState } from 'react';
import {
  ACRYLIC_COMPONENT_GROUPS,
  AcrylicComponentPreview,
} from './previews/AcrylicComponentPreview';
import type { AcrylicComponentId } from './previews/AcrylicComponentPreview';

type ComponentId = AcrylicComponentId;

interface NavigationItem {
  id: ComponentId;
  label: string;
}

interface NavigationGroup {
  id: string;
  label: string;
  items: readonly NavigationItem[];
}

const navigation: readonly NavigationGroup[] = [
  {
    ...ACRYLIC_COMPONENT_GROUPS[0],
    items: [
      { id: 'button', label: 'button' },
      ...ACRYLIC_COMPONENT_GROUPS[0].items,
    ],
  },
  ...ACRYLIC_COMPONENT_GROUPS.slice(1),
];

function App() {
  const [activeId, setActiveId] = useState<ComponentId>('button');
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    basic: true,
  });

  const toggleGroup = (id: string) => {
    setOpenGroups((groups) => ({ ...groups, [id]: !groups[id] }));
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <nav className="sidebar__nav" aria-label="Components">
          {navigation.map((group) => (
            <div className="sidebar__group" key={group.id}>
              <button
                type="button"
                className="sidebar__link sidebar__link--group"
                aria-expanded={Boolean(openGroups[group.id])}
                aria-controls={`sidebar-group-${group.id}`}
                onClick={() => toggleGroup(group.id)}
              >
                {group.label}
                <span className="sidebar__toggle" aria-hidden="true">
                  {openGroups[group.id] ? '−' : '+'}
                </span>
              </button>

              {openGroups[group.id] ? (
                <div
                  className="sidebar__subnav"
                  id={`sidebar-group-${group.id}`}
                >
                  {group.items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="sidebar__link sidebar__link--sub"
                      aria-current={activeId === item.id ? 'page' : undefined}
                      onClick={() => setActiveId(item.id)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </nav>
      </aside>

      <main className="stage">
        <AcrylicComponentPreview component={activeId} />
      </main>
    </div>
  );
}

export default App;
