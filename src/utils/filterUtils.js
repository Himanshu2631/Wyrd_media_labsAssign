export const EMPTY_FILTERS = Object.freeze({
  search: '',
  client: '',
  brand: '',
  status: '',
  priority: '',
  owner: '',
})

const STATUS_ORDER = ['todo', 'in_progress', 'client_review', 'blocked', 'done']
const PRIORITY_ORDER = ['urgent', 'high', 'normal', 'low']

/**
 * Builds an initials -> person lookup map from people-and-clients.json.
 */
export function buildPeopleByInitials(people) {
  return new Map(people.map((person) => [person.initials, person]))
}

/**
 * Returns the brands belonging to `selectedClient`, or all unique brands
 * across the client directory when no client is selected.
 */
export function getAvailableBrands(clientsDirectory, selectedClient) {
  if (selectedClient) {
    const match = clientsDirectory.find((entry) => entry.name === selectedClient)
    return match ? [...match.brands] : []
  }

  const uniqueBrands = new Set()
  for (const entry of clientsDirectory) {
    for (const brand of entry.brands) {
      uniqueBrands.add(brand)
    }
  }
  return [...uniqueBrands]
}

/**
 * Derives dropdown/select options from actual dataset entries without hardcoding.
 */
export function getFilterOptions(items, peopleAndClients, selectedClient = '') {
  const { people, clients } = peopleAndClients

  const presentStatuses = new Set(items.map((item) => item.status))
  const presentPriorities = new Set(items.map((item) => item.priority))

  const statuses = STATUS_ORDER.filter((status) => presentStatuses.has(status))
  for (const status of presentStatuses) {
    if (!statuses.includes(status)) statuses.push(status)
  }

  const priorities = PRIORITY_ORDER.filter((priority) => presentPriorities.has(priority))
  for (const priority of presentPriorities) {
    if (!priorities.includes(priority)) priorities.push(priority)
  }

  return {
    clients: clients.map((entry) => entry.name),
    brands: getAvailableBrands(clients, selectedClient),
    statuses,
    priorities,
    owners: people.map((person) => ({ ...person })),
  }
}

/**
 * Returns a new filter object with `nextClient` applied and clears `brand`
 * if the previously selected brand does not belong to the new client.
 */
export function setClientFilter(filters, nextClient, clientsDirectory) {
  const validBrands = getAvailableBrands(clientsDirectory, nextClient)
  const keepBrand = filters.brand && validBrands.includes(filters.brand)
  return {
    ...filters,
    client: nextClient,
    brand: keepBrand ? filters.brand : '',
  }
}

/**
 * Case-insensitive search across job ID, title, client, brand, work type,
 * and every assigned owner's initials or full name.
 */
export function matchesSearch(item, rawQuery, peopleByInitials) {
  const query = rawQuery.trim().toLowerCase()
  if (!query) return true

  const searchableFields = [
    item.id,
    item.title,
    item.client,
    item.brand,
    item.type,
  ]

  for (const initials of item.owners) {
    searchableFields.push(initials)
    const person = peopleByInitials.get(initials)
    if (person?.name) {
      searchableFields.push(person.name)
    }
  }

  return searchableFields.some((value) =>
    String(value ?? '').toLowerCase().includes(query)
  )
}

/**
 * Applies all general search and dropdown filters using AND logic.
 * Pure: never mutates the input array, items, or filters object.
 */
export function filterWorkItems(items, filters, peopleByInitials) {
  const { search, client, brand, status, priority, owner } = filters

  return items.filter((item) => {
    if (!matchesSearch(item, search, peopleByInitials)) return false
    if (client && item.client !== client) return false
    if (brand && item.brand !== brand) return false
    if (status && item.status !== status) return false
    if (priority && item.priority !== priority) return false
    if (owner && !item.owners.includes(owner)) return false
    return true
  })
}

/**
 * Counts how many general filters (including trimmed search) are active.
 */
export function countActiveFilters(filters) {
  let count = 0
  if (filters.search.trim()) count += 1
  if (filters.client) count += 1
  if (filters.brand) count += 1
  if (filters.status) count += 1
  if (filters.priority) count += 1
  if (filters.owner) count += 1
  return count
}

export function hasActiveFilters(filters) {
  return countActiveFilters(filters) > 0
}
