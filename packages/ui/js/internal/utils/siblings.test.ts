import { beforeEach, describe, expect, it } from 'vitest'
import closestAll from './closest-all.ts'
import next from './next.ts'
import nextAll from './next-all.ts'
import prev from './prev.ts'
import prevAll from './prev-all.ts'
import siblings from './siblings.ts'

let a: HTMLElement, b: HTMLElement, c: HTMLElement, d: HTMLElement

// <ul><li#a.x/><li#b/><li#c.x/><li#d/></ul>
beforeEach(() => {
  document.body.innerHTML = '<ul><li id="a" class="x"></li><li id="b"></li><li id="c" class="x"></li><li id="d"></li></ul>'
  ;[a, b, c, d] = ['a', 'b', 'c', 'd'].map((id) => document.getElementById(id)!)
})

const ids = (list: Element[]) => list.map((el) => el.id)

describe('next and prev', () => {
  it('find the nearest sibling in each direction', () => {
    expect(next(undefined, b)).toBe(c)
    expect(prev(undefined, b)).toBe(a)
  })

  it('skip siblings that do not match the selector', () => {
    expect(next('.x', a)).toBe(c)
    expect(prev('.x', d)).toBe(c)
  })

  it('return undefined at the ends and without an element', () => {
    expect(next(undefined, d)).toBeUndefined()
    expect(prev(undefined, a)).toBeUndefined()
    expect(next()).toBeUndefined()
  })
})

describe('nextAll and prevAll', () => {
  it('list the siblings after, nearest first', () => {
    expect(ids(nextAll(undefined, b))).toEqual(['c', 'd'])
  })

  it('list the siblings before, nearest first', () => {
    expect(ids(prevAll(undefined, c))).toEqual(['b', 'a'])
  })

  it('filter with a selector', () => {
    expect(ids(nextAll('.x', a))).toEqual(['c'])
    expect(ids(prevAll('.x', d))).toEqual(['c', 'a'])
  })

  it('return an empty list at the ends and without an element', () => {
    expect(nextAll(undefined, d)).toEqual([])
    expect(prevAll()).toEqual([])
  })
})

describe('siblings', () => {
  it('lists every sibling except the element, in order', () => {
    expect(ids(siblings(undefined, b))).toEqual(['a', 'c', 'd'])
  })

  it('filters with a selector', () => {
    expect(ids(siblings('.x', a))).toEqual(['c'])
  })

  it('is empty for an element without a parent', () => {
    expect(siblings(undefined, document.createElement('div'))).toEqual([])
  })
})

describe('closestAll', () => {
  it('lists every matching ancestor, nearest first, starting with the element itself', () => {
    document.body.innerHTML = '<section id="outer" class="s"><section id="mid" class="s"><p id="leaf"></p></section></section>'
    const leaf = document.getElementById('leaf')!

    expect(ids(closestAll('.s', leaf))).toEqual(['mid', 'outer'])
    expect(ids(closestAll('#leaf', leaf))).toEqual(['leaf'])
  })

  it('is empty when nothing matches', () => {
    expect(closestAll('.none', a)).toEqual([])
  })
})
