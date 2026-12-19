import React, { useState } from 'react'
import { ChevronDown, Info } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { useCardStyle } from '../../utils/cardStyle'
import {
  ALAM_BRANCHES,
  ALL_MIMANG_MODEL_NODES,
  GAI_GAMIG_CHILDREN,
  GAI_GAMIG_ROOT,
  MIMANG_MODEL_SOURCE,
} from '../../data/learn/mimangModel'

function NodeChip({ node, selectedId, onSelect, prominent = false }) {
  const { colors, isDarkMode } = useTheme()
  const active = selectedId === node.id
  return (
    <button
      type="button"
      onClick={() => onSelect(node.id)}
      aria-pressed={active}
      className="pill-btn"
      style={{
        padding: prominent ? '7px 14px' : '5px 10px',
        borderRadius: '9px',
        border: `1.5px solid ${active ? colors.accentPrimary : prominent ? colors.borderHover : colors.border}`,
        backgroundColor: active
          ? colors.accentPrimary
          : prominent
            ? colors.accentLight
            : colors.bg,
        color: active ? (isDarkMode ? colors.bg : '#fff') : colors.text,
        fontSize: prominent ? '13px' : '12px',
        fontWeight: prominent || active ? '700' : '600',
        cursor: 'pointer',
        fontFamily: 'inherit',
        lineHeight: '1.25',
        whiteSpace: 'nowrap',
      }}
    >
      {node.label}
    </button>
  )
}

export default function MimangModelTree() {
  const { colors } = useTheme()
  const { cardBase } = useCardStyle()
  const [open, setOpen] = useState(true)
  const [selectedId, setSelectedId] = useState('korot-koli')

  const selected = ALL_MIMANG_MODEL_NODES.get(selectedId) || GAI_GAMIG_CHILDREN[0]

  return (
    <div style={{
      ...cardBase,
      marginTop: '18px',
      padding: '16px 18px',
      display: 'flex',
      flexDirection: 'column',
      gap: '14px',
    }}>
      {/* Header row */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '10px',
      }}>
        <div>
          <span style={{
            fontSize: '11px',
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            color: colors.accentPrimary,
          }}>
            Mimang: Model · Weaving Art Technique
          </span>
          <p style={{ margin: '3px 0 0', fontSize: '12.5px', color: colors.textSecondary }}>
            Tap any Mising term in the tree to view its English meaning.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="pill-btn"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            borderRadius: '999px',
            border: `1px solid ${colors.border}`,
            backgroundColor: colors.bg,
            color: colors.textSecondary,
            fontSize: '12px',
            fontWeight: '700',
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          {open ? 'Hide model' : 'Show model'}
          <ChevronDown
            size={14}
            style={{
              transition: 'transform 0.2s ease',
              transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            }}
          />
        </button>
      </div>

      {open && (
        <>
          {/* Selected term meaning bar (extra info without cluttering the tree) */}
          <div
            role="status"
            aria-live="polite"
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              padding: '11px 14px',
              borderRadius: '10px',
              borderLeft: `3px solid ${colors.accentPrimary}`,
              backgroundColor: colors.accentLight,
            }}
          >
            <Info size={16} color={colors.accentPrimary} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
                <strong style={{ fontSize: '14px', color: colors.text }}>{selected.label}</strong>
                <span style={{ fontSize: '11px', fontWeight: '600', color: colors.accentPrimary }}>
                  {selected.group}
                </span>
              </div>
              <p style={{ margin: '2px 0 0', fontSize: '13px', color: colors.textSecondary, lineHeight: '1.5' }}>
                {selected.meaning}
              </p>
            </div>
          </div>

          {/* 1. Gai gamig tree */}
          <div style={{
            padding: '14px',
            borderRadius: '12px',
            border: `1px solid ${colors.border}`,
            backgroundColor: colors.bg,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '10px',
          }}>
            <NodeChip node={GAI_GAMIG_ROOT} selectedId={selectedId} onSelect={setSelectedId} prominent />
            <div style={{ width: '1.5px', height: '14px', backgroundColor: colors.borderHover }} aria-hidden="true" />
            <div style={{
              width: '100%',
              borderTop: `1.5px solid ${colors.borderHover}`,
              paddingTop: '10px',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '8px',
            }}>
              {GAI_GAMIG_CHILDREN.map((item) => (
                <NodeChip key={item.id} node={item} selectedId={selectedId} onSelect={setSelectedId} />
              ))}
            </div>
          </div>

          {/* 2. Alam (System of graphs) tree */}
          <div style={{
            padding: '14px',
            borderRadius: '12px',
            border: `1px solid ${colors.border}`,
            backgroundColor: colors.bg,
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}>
            <div style={{
              fontSize: '11px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '0.8px',
              color: colors.textTertiary,
            }}>
              Alam — System of Graphs
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
              gap: '12px',
              alignItems: 'start',
            }}>
              {ALAM_BRANCHES.map((branch) => {
                const isKingkub = branch.id === 'kingkub-kilab'
                return (
                  <div
                    key={branch.id}
                    style={{
                      gridColumn: isKingkub ? '1 / -1' : undefined,
                      padding: '12px',
                      borderRadius: '10px',
                      border: `1px solid ${colors.border}`,
                      backgroundColor: colors.bgSecondary,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <div>
                      <NodeChip node={branch} selectedId={selectedId} onSelect={setSelectedId} prominent />
                    </div>

                    {branch.children?.map((child) => (
                      <div
                        key={child.id}
                        style={{
                          marginLeft: '10px',
                          paddingLeft: '10px',
                          borderLeft: `1.5px solid ${colors.borderHover}`,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px',
                        }}
                      >
                        <div>
                          <NodeChip node={child} selectedId={selectedId} onSelect={setSelectedId} />
                        </div>

                        {child.children && (
                          <div style={{
                            marginLeft: '8px',
                            paddingLeft: '10px',
                            borderLeft: `1.5px solid ${colors.border}`,
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '6px',
                          }}>
                            {child.children.map((leaf) => (
                              <NodeChip key={leaf.id} node={leaf} selectedId={selectedId} onSelect={setSelectedId} />
                            ))}
                          </div>
                        )}

                        {child.subBranches && (
                          <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
                            gap: '10px',
                          }}>
                            {child.subBranches.map((sub) => (
                              <div
                                key={sub.id}
                                style={{
                                  padding: '10px',
                                  borderRadius: '9px',
                                  border: `1px solid ${colors.border}`,
                                  backgroundColor: colors.bg,
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '8px',
                                }}
                              >
                                <div>
                                  <NodeChip node={sub} selectedId={selectedId} onSelect={setSelectedId} prominent />
                                </div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                  {sub.items.map((item) => (
                                    <React.Fragment key={item.id}>
                                      <NodeChip node={item} selectedId={selectedId} onSelect={setSelectedId} />
                                      {item.children && (
                                        <div style={{
                                          width: '100%',
                                          marginLeft: '10px',
                                          paddingLeft: '10px',
                                          borderLeft: `1.5px solid ${colors.borderHover}`,
                                          display: 'flex',
                                          flexWrap: 'wrap',
                                          gap: '6px',
                                        }}>
                                          {item.children.map((nested) => (
                                            <NodeChip key={nested.id} node={nested} selectedId={selectedId} onSelect={setSelectedId} />
                                          ))}
                                        </div>
                                      )}
                                    </React.Fragment>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )
              })}
            </div>
          </div>

          <p style={{ margin: 0, fontSize: '11.5px', color: colors.textTertiary }}>
            Source: <strong style={{ color: colors.textSecondary }}>{MIMANG_MODEL_SOURCE}</strong>
          </p>
        </>
      )}
    </div>
  )
}
