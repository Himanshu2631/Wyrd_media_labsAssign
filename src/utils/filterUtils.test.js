import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {
  EMPTY_FILTERS,
  buildPeopleByInitials,
  countActiveFilters,
  filterWorkItems,
  getAvailableBrands,
  getFilterOptions,
  setClientFilter,
} from './filterUtils.js'
import { getWorkStats } from './workUtils.js'

const workData = JSON.parse(
  fs.readFileSync(new URL('../../data/work-items.json', import.meta.url), 'utf8')
)
const peopleAndClients = JSON.parse(
  fs.readFileSync(new URL('../../data/people-and-clients.json', import.meta.url), 'utf8')
)
const peopleByInitials = buildPeopleByInitials(peopleAndClients.people)

describe('filterWorkItems search and matching', () => {
  it('returns all items when no filters are active', () => {
    const result = filterWorkItems(workData.items, EMPTY_FILTERS, peopleByInitials)
    assert.equal(result.length, 50)
    assert.equal(countActiveFilters(EMPTY_FILTERS), 0)
  })

  it('supports case-insensitive search by title, type, client, and brand', () => {
    const oats = filterWorkItems(
      workData.items,
      { ...EMPTY_FILTERS, search: '  SUNRISE OATS  ' },
      peopleByInitials
    )
    assert.ok(oats.length > 0)
    assert.ok(oats.every((item) => item.brand === 'Sunrise Oats'))

    const colourGrade = filterWorkItems(
      workData.items,
      { ...EMPTY_FILTERS, search: 'colour grade' },
      peopleByInitials
    )
    assert.ok(colourGrade.length > 0)
    assert.ok(colourGrade.every((item) => item.type === 'Colour Grade'))
  })

  it('supports search by job ID and by owner name or initials', () => {
    const byId = filterWorkItems(
      workData.items,
      { ...EMPTY_FILTERS, search: 'wrd-128' },
      peopleByInitials
    )
    assert.deepEqual(byId.map((i) => i.id), ['WRD-128'])

    const byOwnerName = filterWorkItems(
      workData.items,
      { ...EMPTY_FILTERS, search: 'riya menon' },
      peopleByInitials
    )
    const byOwnerInitials = filterWorkItems(
      workData.items,
      { ...EMPTY_FILTERS, owner: 'RM' },
      peopleByInitials
    )
    assert.ok(byOwnerName.length > 0)
    assert.deepEqual(
      byOwnerName.map((i) => i.id),
      byOwnerInitials.map((i) => i.id)
    )
  })

  it('matches jobs assigned to multiple owners when filtering by any assigned owner', () => {
    // WRD-128 has owners ["MK", "AK"]
    const byMk = filterWorkItems(
      workData.items,
      { ...EMPTY_FILTERS, owner: 'MK' },
      peopleByInitials
    )
    const byAk = filterWorkItems(
      workData.items,
      { ...EMPTY_FILTERS, owner: 'AK' },
      peopleByInitials
    )
    assert.ok(byMk.some((i) => i.id === 'WRD-128'))
    assert.ok(byAk.some((i) => i.id === 'WRD-128'))
  })

  it('combines multiple general filters using AND logic', () => {
    const combined = filterWorkItems(
      workData.items,
      {
        ...EMPTY_FILTERS,
        client: 'Bloom Skincare',
        brand: 'Bloom Men',
        status: 'blocked',
        owner: 'AK',
      },
      peopleByInitials
    )
    assert.ok(combined.length >= 1)
    assert.ok(
      combined.every(
        (item) =>
          item.client === 'Bloom Skincare' &&
          item.brand === 'Bloom Men' &&
          item.status === 'blocked' &&
          item.owners.includes('AK')
      )
    )
    assert.ok(combined.some((i) => i.id === 'WRD-128'))
  })

  it('returns an empty array when no jobs match', () => {
    const result = filterWorkItems(
      workData.items,
      { ...EMPTY_FILTERS, search: 'nonexistent-xyz-999' },
      peopleByInitials
    )
    assert.deepEqual(result, [])
  })

  it('does not mutate original input arrays or filter objects', () => {
    const frozenItems = Object.freeze(
      workData.items.slice(0, 5).map((item) => Object.freeze({ ...item }))
    )
    const frozenFilters = Object.freeze({ ...EMPTY_FILTERS, client: 'Sunrise Foods' })
    const snapshot = structuredClone(frozenItems)

    const result = filterWorkItems(frozenItems, frozenFilters, peopleByInitials)
    assert.notEqual(result, frozenItems)
    assert.deepEqual(frozenItems, snapshot)
  })
})

describe('client-brand dependency and filter options', () => {
  it('returns only brands belonging to the selected client', () => {
    assert.deepEqual(
      getAvailableBrands(peopleAndClients.clients, 'Sunrise Foods'),
      ['Sunrise Chai', 'Sunrise Oats']
    )
    assert.deepEqual(
      getAvailableBrands(peopleAndClients.clients, 'Bloom Skincare'),
      ['Bloom Glow', 'Bloom Men']
    )
    const allExpectedBrands = peopleAndClients.clients.flatMap((c) => c.brands)
    assert.deepEqual(
      getAvailableBrands(peopleAndClients.clients, ''),
      [...new Set(allExpectedBrands)]
    )
  })

  it('resets incompatible brand selection when client changes', () => {
    const start = { ...EMPTY_FILTERS, client: 'Sunrise Foods', brand: 'Sunrise Oats' }

    const switchedClient = setClientFilter(start, 'Kestrel Motors', peopleAndClients.clients)
    assert.equal(switchedClient.client, 'Kestrel Motors')
    assert.equal(switchedClient.brand, '')

    const sameClient = setClientFilter(start, 'Sunrise Foods', peopleAndClients.clients)
    assert.equal(sameClient.brand, 'Sunrise Oats')

    const clearedClient = setClientFilter(start, '', peopleAndClients.clients)
    assert.equal(clearedClient.client, '')
    assert.equal(clearedClient.brand, 'Sunrise Oats')
  })

  it('derives all filter options dynamically from actual data', () => {
    const options = getFilterOptions(workData.items, peopleAndClients, 'Bloom Skincare')
    assert.equal(options.clients.length, 5)
    assert.deepEqual(options.brands, ['Bloom Glow', 'Bloom Men'])
    assert.deepEqual(options.statuses, ['todo', 'in_progress', 'client_review', 'blocked', 'done'])
    assert.deepEqual(options.priorities, ['urgent', 'high', 'normal', 'low'])
    assert.equal(options.owners.length, 7)
  })
})

describe('contextual summary statistics after general filtering', () => {
  it('recomputes stats from the generally filtered dataset', () => {
    const bloomItems = filterWorkItems(
      workData.items,
      { ...EMPTY_FILTERS, client: 'Bloom Skincare' },
      peopleByInitials
    )
    const bloomStats = getWorkStats(bloomItems, workData.today)

    assert.equal(bloomStats.total, 10)
    assert.equal(bloomStats.uniqueClients, 1)
    assert.equal(bloomStats.overdue, 3)
    assert.equal(bloomStats.blocked, 2)
    assert.equal(bloomStats.dueToday, 1)
    // WRD-128 is both overdue and blocked inside Bloom Skincare: 3 + 2 + 1 - 1 = 5
    assert.equal(bloomStats.needsAttention, 5)
    assert.equal(bloomStats.completed, 1)
  })
})
