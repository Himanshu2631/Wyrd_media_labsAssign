import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {
  OVERLOADED_GROUP_LIMIT,
  getDatasetByMode,
  getDatasetModeOptions,
} from './datasetUtils.js'
import { getWorkStats, groupWorkItems } from './workUtils.js'

const workData = JSON.parse(
  fs.readFileSync(new URL('../../data/work-items.json', import.meta.url), 'utf8')
)

describe('datasetUtils', () => {
  it('returns 50 cloned jobs for normal mode without mutating original data', () => {
    const frozenItems = Object.freeze(
      workData.items.map((item) => Object.freeze({ ...item, owners: Object.freeze([...item.owners]) }))
    )
    const snapshot = structuredClone(workData.items)

    const normal = getDatasetByMode(frozenItems, 'normal')
    assert.equal(normal.length, 50)
    assert.notEqual(normal, frozenItems)
    assert.notEqual(normal[0], frozenItems[0])
    assert.notEqual(normal[0].owners, frozenItems[0].owners)
    assert.deepEqual(normal, snapshot)
  })

  it('returns 0 jobs for empty mode', () => {
    assert.deepEqual(getDatasetByMode(workData.items, 'empty'), [])
    const emptyStats = getWorkStats(getDatasetByMode(workData.items, 'empty'), workData.today)
    assert.equal(emptyStats.total, 0)
    assert.equal(emptyStats.needsAttention, 0)
    assert.equal(emptyStats.active, 0)
  })

  it('generates 250 jobs with unique stable IDs and preserved fields for overloaded mode', () => {
    const overloaded = getDatasetByMode(workData.items, 'overloaded')
    assert.equal(overloaded.length, 250)

    const ids = overloaded.map((item) => item.id)
    assert.equal(new Set(ids).size, 250)

    // First copy keeps original fields and is not marked as synthetic.
    assert.equal(overloaded[0].id, workData.items[0].id)
    assert.equal(overloaded[0].isDemoCopy, undefined)

    // Synthetic copies preserve every non-ID field and mark isDemoCopy: true.
    const secondCopyFirst = overloaded[50]
    assert.equal(secondCopyFirst.id, `${workData.items[0].id}-C2`)
    assert.equal(secondCopyFirst.isDemoCopy, true)
    assert.equal(secondCopyFirst.title, workData.items[0].title)
    assert.equal(secondCopyFirst.client, workData.items[0].client)
    assert.equal(secondCopyFirst.brand, workData.items[0].brand)
    assert.equal(secondCopyFirst.type, workData.items[0].type)
    assert.equal(secondCopyFirst.status, workData.items[0].status)
    assert.equal(secondCopyFirst.priority, workData.items[0].priority)
    assert.equal(secondCopyFirst.due, workData.items[0].due)
    assert.deepEqual(secondCopyFirst.owners, workData.items[0].owners)
  })

  it('produces exact expected statistics and exclusive group counts in overloaded mode', () => {
    const overloaded = getDatasetByMode(workData.items, 'overloaded')
    const stats = getWorkStats(overloaded, workData.today)

    assert.deepEqual(stats, {
      total: 250,
      uniqueClients: 5,
      active: 205,
      completed: 45,
      overdue: 50,
      blocked: 20,
      dueToday: 25,
      needsAttention: 90,
    })

    const groups = groupWorkItems(overloaded, workData.today)
    assert.deepEqual(
      groups.map((g) => ({ key: g.key, count: g.items.length })),
      [
        { key: 'overdue', count: 50 },
        { key: 'blocked', count: 15 },
        { key: 'due_today', count: 25 },
        { key: 'other_active', count: 115 },
        { key: 'completed', count: 45 },
      ]
    )
  })

  it('derives selector options dynamically from base count', () => {
    assert.deepEqual(getDatasetModeOptions(workData.items.length), [
      { key: 'normal', label: 'Normal', count: 50 },
      { key: 'empty', label: 'Empty', count: 0 },
      { key: 'overloaded', label: 'Overloaded', count: 250 },
    ])
    assert.equal(OVERLOADED_GROUP_LIMIT, 12)
  })
})
