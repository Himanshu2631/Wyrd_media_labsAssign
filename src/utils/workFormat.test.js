import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  formatFullDate,
  formatRelativeDue,
  formatShortDate,
  getGroupDisplayLabel,
  getPriorityLabel,
  getStatusLabel,
} from './workFormat.js'

const TODAY = '2026-11-20'

describe('workFormat helpers', () => {
  it('maps raw statuses and priorities to human-readable labels', () => {
    assert.equal(getStatusLabel('todo'), 'To do')
    assert.equal(getStatusLabel('in_progress'), 'In progress')
    assert.equal(getStatusLabel('client_review'), 'Client review')
    assert.equal(getStatusLabel('blocked'), 'Blocked')
    assert.equal(getStatusLabel('done'), 'Done')
    assert.equal(getStatusLabel('unknown_status'), 'unknown_status')

    assert.equal(getPriorityLabel('urgent'), 'Urgent')
    assert.equal(getPriorityLabel('high'), 'High')
    assert.equal(getPriorityLabel('normal'), 'Normal')
    assert.equal(getPriorityLabel('low'), 'Low')

    assert.equal(getGroupDisplayLabel('blocked'), 'Blocked — not overdue')
  })

  it('formats short and full dates safely in UTC', () => {
    assert.equal(formatShortDate('2026-11-20'), 'Nov 20')
    assert.equal(formatFullDate('2026-11-20'), 'Fri, Nov 20, 2026')
    assert.equal(formatFullDate('2026-11-16'), 'Mon, Nov 16, 2026')
  })

  it('formats relative deadlines for active jobs and calendar dates for completed jobs', () => {
    assert.equal(formatRelativeDue({ status: 'blocked', due: '2026-11-16' }, TODAY), '4 days overdue')
    assert.equal(formatRelativeDue({ status: 'todo', due: '2026-11-19' }, TODAY), '1 day overdue')
    assert.equal(formatRelativeDue({ status: 'in_progress', due: TODAY }, TODAY), 'Due today')
    assert.equal(formatRelativeDue({ status: 'todo', due: '2026-11-21' }, TODAY), 'Due tomorrow')
    assert.equal(formatRelativeDue({ status: 'todo', due: '2026-11-25' }, TODAY), 'In 5 days')
    assert.equal(formatRelativeDue({ status: 'done', due: '2026-11-16' }, TODAY), 'Nov 16')
    assert.equal(formatRelativeDue({ status: 'done', due: TODAY }, TODAY), 'Nov 20')
  })
})
