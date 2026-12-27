import React, { useMemo, useState } from 'react';
import { Check, Palette, Plus, Search, Trash2, X } from 'lucide-react';
import {
  COLOUR_FILTER_KEYS,
  FASHION_COLOUR_LIBRARY,
  MULTICOLOUR_GRADIENT,
  filterColourShades,
  isMulticolourSwatch,
  normalizeHex,
  type ColourFilterKey,
  type ColourShade,
  type SavedProductColour,
} from '../../lib/colourPalette';

interface ColourPaletteModalProps {
  open: boolean;
  selected: SavedProductColour[];
  customColours: SavedProductColour[];
  onClose: () => void;
  onChangeSelected: (next: SavedProductColour[]) => void;
  onAddCustomColour: (colour: SavedProductColour) => Promise<void> | void;
}

export function ColourPaletteModal({
  open,
  selected,
  customColours,
  onClose,
  onChangeSelected,
  onAddCustomColour,
}: ColourPaletteModalProps) {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<ColourFilterKey>('All Colours');
  const [customOpen, setCustomOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customHex, setCustomHex] = useState('#A85D6E');
  const [customError, setCustomError] = useState('');
  const [savingCustom, setSavingCustom] = useState(false);

  // Merge built-in library + custom shades so search/filters work seamlessly across both.
  const allShades = useMemo<ColourShade[]>(() => {
    const customAsShades: ColourShade[] = customColours.map((c) => ({
      name: c.name,
      hex: c.hex,
      family: (c.family as ColourShade['family']) || ('White & Neutrals' as ColourShade['family']),
      tags: [],
    }));
    // Keep custom shades separated under a clean label by filtering separately when needed.
    return [...FASHION_COLOUR_LIBRARY, ...customAsShades];
  }, [customColours]);

  const selectedNameSet = useMemo(
    () => new Set(selected.map((c) => c.name.trim().toLowerCase())),
    [selected],
  );

  const filteredBuiltIn = useMemo(
    () => filterColourShades(FASHION_COLOUR_LIBRARY, activeFilter, search),
    [activeFilter, search],
  );

  const filteredCustom = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customColours.filter((c) => {
      if (activeFilter !== 'All Colours') return false;
      if (!q) return true;
      return `${c.name} custom ${c.hex}`.toLowerCase().includes(q);
    });
  }, [customColours, activeFilter, search]);

  // Group built-in filtered shades by primary family heading while preserving order.
  const groupedBuiltIn = useMemo(() => {
    const map = new Map<string, ColourShade[]>();
    for (const shade of filteredBuiltIn) {
      const list = map.get(shade.family) || [];
      list.push(shade);
      map.set(shade.family, list);
    }
    return Array.from(map.entries());
  }, [filteredBuiltIn]);

  if (!open) return null;

  const isLightHex = (hex: string): boolean => {
    const norm = normalizeHex(hex);
    if (!norm) return true;
    const r = parseInt(norm.slice(1, 3), 16);
    const g = parseInt(norm.slice(3, 5), 16);
    const b = parseInt(norm.slice(5, 7), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) > 195;
  };

  const toggleColour = (colour: SavedProductColour) => {
    const key = colour.name.trim().toLowerCase();
    if (selectedNameSet.has(key)) {
      onChangeSelected(selected.filter((c) => c.name.trim().toLowerCase() !== key));
    } else {
      onChangeSelected([...selected, { ...colour, hex: normalizeHex(colour.hex) || colour.hex }]);
    }
  };

  const handleSelectFilteredFamily = () => {
    if (activeFilter === 'All Colours' || filteredBuiltIn.length === 0) return;
    const next = [...selected];
    const seen = new Set(next.map((c) => c.name.trim().toLowerCase()));
    for (const s of filteredBuiltIn) {
      const key = s.name.trim().toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        next.push({ name: s.name, hex: s.hex, family: s.family });
      }
    }
    onChangeSelected(next);
  };

  const handleClearAll = () => {
    if (selected.length === 0) return;
    if (!window.confirm(`Clear all ${selected.length} selected colour(s)?`)) return;
    onChangeSelected([]);
  };

  const handleAddCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCustomError('');
    const trimmedName = customName.trim();
    const normHex = normalizeHex(customHex);
    if (!trimmedName) {
      setCustomError('Enter a colour name.');
      return;
    }
    if (trimmedName.length > 48) {
      setCustomError('Colour name must be 48 characters or fewer.');
      return;
    }
    if (!normHex) {
      setCustomError('Enter a valid HEX code (e.g. #A85D6E).');
      return;
    }
    const nameKey = trimmedName.toLowerCase();
    const dupName = allShades.some((s) => s.name.trim().toLowerCase() === nameKey);
    if (dupName) {
      setCustomError(`A colour named "${trimmedName}" already exists.`);
      return;
    }
    const dupHex = allShades.some((s) => normalizeHex(s.hex) === normHex);
    if (dupHex) {
      setCustomError(`A shade with HEX ${normHex} already exists in the palette.`);
      return;
    }
    const newColour: SavedProductColour = {
      name: trimmedName,
      hex: normHex,
      family: 'Custom',
      isCustom: true,
    };
    setSavingCustom(true);
    try {
      await onAddCustomColour(newColour);
      if (!selectedNameSet.has(nameKey)) {
        onChangeSelected([...selected, newColour]);
      }
      setCustomName('');
      setCustomOpen(false);
    } finally {
      setSavingCustom(false);
    }
  };

  const normalizedPreviewHex = normalizeHex(customHex) || '#CCCCCC';
  const totalMatches = filteredBuiltIn.length + filteredCustom.length;

  return (
    <div
      className="drawer-backdrop"
      style={{ alignItems: 'center', justifyContent: 'center', padding: '0.75rem', zIndex: 130 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Select product colours"
    >
      <div
        className="colour-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Fixed Header */}
        <div className="colour-modal__header">
          <div>
            <h3 className="heading-md" style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <Palette size={18} style={{ color: 'var(--champagne)' }} />
              Select Colours &amp; Shades
            </h3>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.72rem', color: 'var(--umber)' }}>
              {FASHION_COLOUR_LIBRARY.length} curated shades{customColours.length > 0 ? ` + ${customColours.length} custom` : ''} · Select one or more shades
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close colour selector" className="colour-modal__icon-btn">
            <X size={20} />
          </button>
        </div>

        {/* Selected Colours Summary Bar */}
        <div className="colour-modal__selected-bar">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span className="field-label" style={{ margin: 0 }}>
              Selected ({selected.length})
            </span>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {activeFilter !== 'All Colours' && filteredBuiltIn.length > 0 && (
                <button
                  type="button"
                  className="admin-btn-sm"
                  onClick={handleSelectFilteredFamily}
                  title={`Select all ${filteredBuiltIn.length} shades in ${activeFilter}`}
                >
                  Select All in {activeFilter} ({filteredBuiltIn.length})
                </button>
              )}
              <button
                type="button"
                className="admin-btn-sm"
                onClick={() => {
                  setCustomOpen((prev) => !prev);
                  setCustomError('');
                }}
              >
                <Plus size={12} /> Add Custom Colour
              </button>
              {selected.length > 0 && (
                <button
                  type="button"
                  className="admin-btn-sm admin-btn-sm--danger"
                  onClick={handleClearAll}
                >
                  <Trash2 size={12} /> Clear All
                </button>
              )}
            </div>
          </div>

          {selected.length === 0 ? (
            <div style={{ fontSize: '0.72rem', color: 'var(--umber)' }}>
              No colours selected yet. Click any swatch below to add it.
            </div>
          ) : (
            <div className="colour-chip-list">
              {selected.map((c) => (
                <span key={c.name} className="colour-selected-chip">
                  <span
                    className="colour-dot"
                    style={{
                      background: isMulticolourSwatch(c) ? MULTICOLOUR_GRADIENT : c.hex,
                    }}
                  />
                  <span>{c.name}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${c.name}`}
                    onClick={() => toggleColour(c)}
                    className="colour-selected-chip__x"
                  >
                    <X size={11} />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Add Custom Colour Inline Form */}
          {customOpen && (
            <div className="colour-custom-box">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', alignItems: 'flex-end' }}>
                <label className="field-group" style={{ flex: '1 1 170px', margin: 0 }}>
                  <span className="field-label">Custom Colour Name *</span>
                  <input
                    className="field-input"
                    style={{ minHeight: 34 }}
                    placeholder="e.g. Royal Sindoor"
                    value={customName}
                    onChange={(e) => {
                      setCustomName(e.target.value);
                      setCustomError('');
                    }}
                  />
                </label>
                <label className="field-group" style={{ flex: '0 0 120px', margin: 0 }}>
                  <span className="field-label">HEX Code *</span>
                  <input
                    className="field-input"
                    style={{ minHeight: 34, fontFamily: 'monospace' }}
                    placeholder="#A85D6E"
                    value={customHex}
                    onChange={(e) => {
                      setCustomHex(e.target.value);
                      setCustomError('');
                    }}
                  />
                </label>
                <label className="field-group" style={{ flex: '0 0 auto', margin: 0 }}>
                  <span className="field-label">Picker</span>
                  <input
                    type="color"
                    aria-label="Pick custom colour"
                    value={normalizedPreviewHex}
                    onChange={(e) => {
                      setCustomHex(e.target.value.toUpperCase());
                      setCustomError('');
                    }}
                    style={{ width: 42, height: 34, padding: 2, borderRadius: 4, border: '1px solid var(--stone)', background: 'var(--ivory)', cursor: 'pointer' }}
                  />
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <span
                    className="colour-custom-preview"
                    style={{ background: normalizedPreviewHex }}
                    title={`Preview: ${normalizedPreviewHex}`}
                  />
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ minHeight: 34, padding: '0 0.9rem', fontSize: '0.7rem' }}
                    disabled={savingCustom}
                    onClick={(e) => void handleAddCustomSubmit(e)}
                  >
                    {savingCustom ? 'Saving…' : 'Save & Select'}
                  </button>
                </div>
              </div>
              {customError && (
                <div style={{ fontSize: '0.7rem', color: 'var(--error)', marginTop: '0.35rem' }}>
                  {customError}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Search & Family Filter Chips */}
        <div className="colour-modal__controls">
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 11, color: 'var(--umber)' }} />
            <input
              className="field-input"
              style={{ paddingLeft: 32, minHeight: 36, width: '100%' }}
              placeholder="Search shade name, family, or HEX (e.g. Dusty Rose, Emerald, #6D1A2B)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="colour-filter-row" role="tablist" aria-label="Colour families">
            {COLOUR_FILTER_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeFilter === key}
                className={`colour-filter-chip ${activeFilter === key ? 'colour-filter-chip--active' : ''}`}
                onClick={() => setActiveFilter(key)}
              >
                {key}
              </button>
            ))}
          </div>
          <div style={{ fontSize: '0.68rem', color: 'var(--umber)' }}>
            Showing {totalMatches} matching shade{totalMatches === 1 ? '' : 's'}
            {activeFilter !== 'All Colours' ? ` in ${activeFilter}` : ''}
          </div>
        </div>

        {/* Dedicated Independently Scrollable Swatch Grid */}
        <div className="colour-modal__scroll">
          {filteredCustom.length > 0 && (
            <section className="colour-family-section">
              <h4 className="colour-family-heading">Custom Saved Colours ({filteredCustom.length})</h4>
              <div className="colour-swatch-grid">
                {filteredCustom.map((c) => {
                  const isSel = selectedNameSet.has(c.name.trim().toLowerCase());
                  const light = isLightHex(c.hex);
                  return (
                    <button
                      key={`custom-${c.name}`}
                      type="button"
                      onClick={() => toggleColour(c)}
                      className={`colour-swatch-card ${isSel ? 'colour-swatch-card--selected' : ''}`}
                      aria-pressed={isSel}
                      title={`${c.name} (${c.hex})`}
                    >
                      <span
                        className="colour-swatch-box"
                        style={{ background: c.hex }}
                      >
                        {isSel && (
                          <Check size={14} strokeWidth={2.5} style={{ color: light ? '#2C1E18' : '#FFFFFF' }} />
                        )}
                      </span>
                      <span className="colour-swatch-name">{c.name}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {groupedBuiltIn.map(([family, shades]) => (
            <section key={family} className="colour-family-section">
              <h4 className="colour-family-heading">
                {family} ({shades.length})
              </h4>
              <div className="colour-swatch-grid">
                {shades.map((shade) => {
                  const isSel = selectedNameSet.has(shade.name.trim().toLowerCase());
                  const multi = isMulticolourSwatch(shade);
                  const light = !multi && isLightHex(shade.hex);
                  return (
                    <button
                      key={`${shade.family}-${shade.name}`}
                      type="button"
                      onClick={() =>
                        toggleColour({
                          name: shade.name,
                          hex: shade.hex,
                          family: shade.family,
                        })
                      }
                      className={`colour-swatch-card ${isSel ? 'colour-swatch-card--selected' : ''}`}
                      aria-pressed={isSel}
                      title={`${shade.name} · ${shade.family} (${shade.hex})`}
                    >
                      <span
                        className="colour-swatch-box"
                        style={{
                          background: multi ? MULTICOLOUR_GRADIENT : shade.hex,
                        }}
                      >
                        {isSel && (
                          <Check size={14} strokeWidth={2.5} style={{ color: light ? '#2C1E18' : '#FFFFFF' }} />
                        )}
                      </span>
                      <span className="colour-swatch-name">{shade.name}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}

          {totalMatches === 0 && (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--umber)', fontSize: '0.82rem' }}>
              No shades match “{search}”. Try another term or click <strong>Add Custom Colour</strong> above.
            </div>
          )}
        </div>

        {/* Fixed Footer */}
        <div className="colour-modal__footer">
          <span style={{ fontSize: '0.72rem', color: 'var(--umber)' }}>
            {selected.length} colour{selected.length === 1 ? '' : 's'} selected
          </span>
          <button type="button" className="btn btn-primary" style={{ minHeight: 38 }} onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
