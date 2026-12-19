import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {
  isCompleted,
  isActive,
  isOverdue,
  isBlocked,
  isDueToday,
  needsAttention,
  getDaysUntilDue,
  getWorkStats,
  groupWorkItems,
  sortWorkItems,
} from './workUtils.js'

const TODAY = '2026-11-20'

const dataset = JSON.parse(
  fs.readFileSync(new URL('../../data/work-items.json', import.meta.url), 'utf8')
)

describe('status and date predicates', () => {
  it('treats completed jobs with past deadlines as completed only, not overdue or needing attention', () => {
    const item = { id: 'T-1', client: 'A', status: 'done', priority: 'urgent', due: '2026-11-10' }
    assert.equal(isCompleted(item), true)
    assert.equal(isActive(item), false)
    assert.equal(isOverdue(item, TODAY), false)
    assert.equal(isBlocked(item), false)
    assert.equal(isDueToday(item, TODAY), false)
    assert.equal(needsAttention(item, TODAY), false)
    assert.equal(getDaysUntilDue(item, TODAY), -10)
  })

  it('handles jobs due today (unfinished vs completed)', () => {
    const openToday = { id: 'T-2', client: 'A', status: 'todo', priority: 'normal', due: TODAY }
    const doneToday = { id: 'T-3', client: 'A', status: 'done', priority: 'low', due: TODAY }

    assert.equal(isDueToday(openToday, TODAY), true)
    assert.equal(isOverdue(openToday, TODAY), false)
    assert.equal(needsAttention(openToday, TODAY), true)
    assert.equal(getDaysUntilDue(openToday, TODAY), 0)

    assert.equal(isDueToday(doneToday, TODAY), false)
    assert.equal(needsAttention(doneToday, TODAY), false)
  })

  it('handles future active jobs as neither overdue nor needing attention', () => {
    const future = { id: 'T-4', client: 'A', status: 'in_progress', priority: 'high', due: '2026-11-25' }
    assert.equal(isActive(future), true)
    assert.equal(isOverdue(future, TODAY), false)
    assert.equal(isDueToday(future, TODAY), false)
    assert.equal(needsAttention(future, TODAY), false)
    assert.equal(getDaysUntilDue(future, TODAY), 5)
  })

  it('calculates UTC-safe calendar day differences across month and year boundaries', () => {
    assert.equal(getDaysUntilDue({ due: '2026-12-01' }, '2026-11-30'), 1)
    assert.equal(getDaysUntilDue({ due: '2027-01-01' }, '2026-12-31'), 1)
    assert.equal(getDaysUntilDue({ due: '2026-03-09' }, '2026-03-07'), 2)
  })

  it('classifies a job that is both overdue and blocked into the overdue group only', () => {
    const both = { id: 'T-5', client: 'A', status: 'blocked', priority: 'normal', due: '2026-11-16' }

    assert.equal(isOverdue(both, TODAY), true)
    assert.equal(isBlocked(both), true)
    assert.equal(needsAttention(both, TODAY), true)

    const stats = getWorkStats([both], TODAY)
    assert.equal(stats.overdue, 1)
    assert.equal(stats.blocked, 1)
    assert.equal(stats.needsAttention, 1)

    const groups = Object.fromEntries(groupWorkItems([both], TODAY).map((g) => [g.key, g.items]))
    assert.equal(groups.overdue.length, 1)
    assert.equal(groups.blocked.length, 0)
  })
})

describe('empty arrays and non-mutation', () => {
  it('handles empty arrays cleanly across stats, grouping, and sorting', () => {
    const stats = getWorkStats([], TODAY)
    assert.deepEqual(stats, {
      total: 0,
      uniqueClients: 0,
      active: 0,
      completed: 0,
      overdue: 0,
      blocked: 0,
      dueToday: 0,
      needsAttention: 0,
    })

    const groups = groupWorkItems([], TODAY)
    assert.equal(groups.length, 5)
    assert.deepEqual(
      groups.map((g) => g.key),
      ['overdue', 'blocked', 'due_today', 'other_active', 'completed']
    )
    for (const group of groups) {
      assert.deepEqual(group.items, [])
    }

    assert.deepEqual(sortWorkItems([], 'overdue', TODAY), [])
  })

  it('does not mutate input arrays or job objects', () => {
    const input = [
      Object.freeze({ id: 'Z-2', client: 'B', status: 'todo', priority: 'low', due: '2026-11-19' }),
      Object.freeze({ id: 'A-1', client: 'A', status: 'blocked', priority: 'normal', due: '2026-11-18' }),
      Object.freeze({ id: 'M-3', client: 'A', status: 'done', priority: 'urgent', due: '2026-11-22' }),
    ]
    const frozenInput = Object.freeze([...input])
    const snapshot = structuredClone(frozenInput)

    getWorkStats(frozenInput, TODAY)
    groupWorkItems(frozenInput, TODAY)
    sortWorkItems(frozenInput, 'overdue', TODAY)
    sortWorkItems(frozenInput, 'blocked', TODAY)
    sortWorkItems(frozenInput, 'due_today', TODAY)
    sortWorkItems(frozenInput, 'other_active', TODAY)
    sortWorkItems(frozenInput, 'completed', TODAY)

    assert.deepEqual(frozenInput, snapshot)
  })
})

describe('sorting rules', () => {
  it('sorts overdue: blocked first, then oldest deadline, then priority, then id', () => {
    const items = [
      { id: 'O-1', status: 'in_progress', priority: 'urgent', due: '2026-11-17' },
      { id: 'O-2', status: 'todo', priority: 'low', due: '2026-11-16' },
      { id: 'O-3', status: 'todo', priority: 'high', due: '2026-11-16' },
      { id: 'O-4', status: 'blocked', priority: 'low', due: '2026-11-19' },
      { id: 'O-5', status: 'blocked', priority: 'normal', due: '2026-11-15' },
      { id: 'O-6', status: 'todo', priority: 'high', due: '2026-11-16' },
    ]
    const sorted = sortWorkItems(items, 'overdue', TODAY)
    assert.deepEqual(
      sorted.map((i) => i.id),
      ['O-5', 'O-4', 'O-3', 'O-6', 'O-2', 'O-1']
    )
  })

  it('sorts blocked and other_active by earliest deadline, then priority, then id', () => {
    const items = [
      { id: 'B-1', status: 'blocked', priority: 'urgent', due: '2026-11-28' },
      { id: 'B-2', status: 'blocked', priority: 'low', due: '2026-11-22' },
      { id: 'B-3', status: 'blocked', priority: 'high', due: '2026-11-22' },
      { id: 'B-4', status: 'blocked', priority: 'normal', due: '2026-11-22' },
    ]
    assert.deepEqual(
      sortWorkItems(items, 'blocked', TODAY).map((i) => i.id),
      ['B-3', 'B-4', 'B-2', 'B-1']
    )
    assert.deepEqual(
      sortWorkItems(items, 'other_active', TODAY).map((i) => i.id),
      ['B-3', 'B-4', 'B-2', 'B-1']
    )
  })

  it('sorts due_today by priority rank urgent > high > normal > low, then id', () => {
    const items = [
      { id: 'D-1', status: 'todo', priority: 'low', due: TODAY },
      { id: 'D-2', status: 'todo', priority: 'normal', due: TODAY },
      { id: 'D-3', status: 'in_progress', priority: 'urgent', due: TODAY },
      { id: 'D-4', status: 'client_review', priority: 'high', due: TODAY },
      { id: 'D-0', status: 'todo', priority: 'high', due: TODAY },
    ]
    assert.deepEqual(
      sortWorkItems(items, 'due_today', TODAY).map((i) => i.id),
      ['D-3', 'D-0', 'D-4', 'D-2', 'D-1']
    )
  })

  it('sorts completed by latest deadline first, then id', () => {
    const items = [
      { id: 'C-1', status: 'done', priority: 'urgent', due: '2026-11-10' },
      { id: 'C-2', status: 'done', priority: 'low', due: '2026-11-29' },
      { id: 'C-3', status: 'done', priority: 'high', due: '2026-11-29' },
      { id: 'C-4', status: 'done', priority: 'normal', due: '2026-11-20' },
    ]
    assert.deepEqual(
      sortWorkItems(items, 'completed', TODAY).map((i) => i.id),
      ['C-2', 'C-3', 'C-4', 'C-1']
    )
  })
})

describe('actual assignment dataset verification', () => {
  it('matches all expected statistics', () => {
    const stats = getWorkStats(dataset.items, dataset.today)
    assert.deepEqual(stats, {
      total: 50,
      uniqueClients: 5,
      active: 41,
      completed: 9,
      overdue: 10,
      blocked: 4,
      dueToday: 5,
      needsAttention: 18,
    })
  })

  it('groups exclusively in display order with no duplicates or omissions', () => {
    const groups = groupWorkItems(dataset.items, dataset.today)

    assert.deepEqual(
      groups.map((g) => g.key),
      ['overdue', 'blocked', 'due_today', 'other_active', 'completed']
    )

    assert.deepEqual(
      groups.map((g) => ({ key: g.key, count: g.items.length })),
      [
        { key: 'overdue', count: 10 },
        { key: 'blocked', count: 3 },
        { key: 'due_today', count: 5 },
        { key: 'other_active', count: 23 },
        { key: 'completed', count: 9 },
      ]
    )

    const allGroupedIds = groups.flatMap((g) => g.items.map((item) => item.id))
    assert.equal(allGroupedIds.length, dataset.items.length)
    assert.equal(new Set(allGroupedIds).size, dataset.items.length)

    // WRD-128 is both overdue and blocked — it should be the first item in Overdue.
    assert.equal(groups[0].items[0].id, 'WRD-128')
  })
})
