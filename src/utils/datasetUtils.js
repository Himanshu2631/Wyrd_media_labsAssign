export const OVERLOADED_COPY_COUNT = 5
export const OVERLOADED_GROUP_LIMIT = 12

export const DATASET_MODES = Object.freeze(['normal', 'empty', 'overloaded'])

function cloneItem(item, overrides = {}) {
  return {
    ...item,
    owners: [...item.owners],
    ...overrides,
  }
}

/**
 * Generates a dataset copy for the requested demo mode without ever
 * mutating the original dataset array or its job objects.
 *
 * - `normal`: shallow clones of the original 50 jobs.
 * - `empty`: empty array (0 jobs).
 * - `overloaded`: 5 copies (250 jobs) with unique stable IDs.
 *   Copy 1 keeps the original IDs; copies 2..5 add `-C2`..`-C5` suffixes
 *   and set `isDemoCopy: true` so synthetic rows are clearly identifiable.
 */
export function getDatasetByMode(items, mode = 'normal') {
  if (mode === 'empty') {
    return []
  }

  if (mode === 'overloaded') {
    const result = []
    for (let copyIndex = 0; copyIndex < OVERLOADED_COPY_COUNT; copyIndex += 1) {
      for (const item of items) {
        if (copyIndex === 0) {
          result.push(cloneItem(item))
        } else {
          result.push(
            cloneItem(item, {
              id: `${item.id}-C${copyIndex + 1}`,
              isDemoCopy: true,
            })
          )
        }
      }
    }
    return result
  }

  return items.map((item) => cloneItem(item))
}

/**
 * Derives selector labels and counts dynamically from the base dataset size.
 */
export function getDatasetModeOptions(baseCount) {
  return [
    { key: 'normal', label: 'Normal', count: baseCount },
    { key: 'empty', label: 'Empty', count: 0 },
    {
      key: 'overloaded',
      label: 'Overloaded',
      count: baseCount * OVERLOADED_COPY_COUNT,
    },
  ]
}
