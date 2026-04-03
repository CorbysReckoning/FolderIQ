import { describe, it, expect } from 'vitest'
import { calculateReadTime, slugify } from '../../src/utils/markdown'

describe('calculateReadTime', () => {
  it('returns 1 for empty content', () => {
    expect(calculateReadTime('')).toBe(1)
  })

  it('returns 1 for content with fewer than 200 words', () => {
    const content = Array(100).fill('word').join(' ')
    expect(calculateReadTime(content)).toBe(1)
  })

  it('returns 1 for exactly 200 words', () => {
    const content = Array(200).fill('word').join(' ')
    expect(calculateReadTime(content)).toBe(1)
  })

  it('returns 2 for 201 words', () => {
    const content = Array(201).fill('word').join(' ')
    expect(calculateReadTime(content)).toBe(2)
  })

  it('returns 5 for 1000 words', () => {
    const content = Array(1000).fill('word').join(' ')
    expect(calculateReadTime(content)).toBe(5)
  })
})

describe('slugify', () => {
  it('lowercases text', () => {
    expect(slugify('Hello World')).toBe('hello-world')
  })

  it('replaces spaces with hyphens', () => {
    expect(slugify('hello world')).toBe('hello-world')
  })

  it('removes special characters', () => {
    expect(slugify('Hello, World!')).toBe('hello-world')
  })

  it('collapses multiple spaces to single hyphen', () => {
    expect(slugify('hello   world')).toBe('hello-world')
  })

  it('handles headings with code backticks', () => {
    expect(slugify('Using `useState` hook')).toBe('using-usestate-hook')
  })
})
