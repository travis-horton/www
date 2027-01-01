import React, { useRef } from 'react';

// tabs: [{ id, label }]. The panel each tab shows has the id `panel-<id>`.
export const Tabs = ({ tabs, current, onChange, label }) => {
  const buttons = useRef({});

  // The arrow keys move between tabs, and Tab goes on into the panel.
  const onKeyDown = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const i = tabs.findIndex((t) => t.id === current);
    const { id } = tabs[(i + step + tabs.length) % tabs.length];
    onChange(id);
    buttons.current[id].focus();
  };

  return (
    <div className="oaks__tabs" role="tablist" aria-label={label}>
      {tabs.map((t) => (
        <button
          type="button"
          role="tab"
          key={t.id}
          id={`tab-${t.id}`}
          ref={(el) => {
            buttons.current[t.id] = el;
          }}
          aria-selected={t.id === current}
          aria-controls={`panel-${t.id}`}
          tabIndex={t.id === current ? 0 : -1}
          onClick={() => onChange(t.id)}
          onKeyDown={onKeyDown}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
};
