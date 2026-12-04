import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Combobox,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
} from '@/components/ui/combobox'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import { discoveryQueries } from '../api/queries'
import type { ListingSearchParams } from '../schemas/search-params'
import type {
  AttributeDefinition,
  CategoryFacet,
  CategoryNode,
} from '@/types/listing'

const ANY_SELECT_VALUE = '__any__'

type OptionItem = { label: string; value: string }

type SearchFilterPanelProps = {
  value: ListingSearchParams
  onChange: (next: ListingSearchParams) => void
  onReset: () => void
  categoryContext?: CategoryNode | null
  categoryFacets?: CategoryFacet[]
  instant?: boolean
}

export function SearchFilterPanel({
  value,
  onChange,
  onReset,
  categoryContext,
  categoryFacets = [],
  instant = true,
}: SearchFilterPanelProps) {
  const { data: cities = [] } = useQuery(discoveryQueries.cities())

  const [minPriceInput, setMinPriceInput] = useState(
    value.minPrice !== undefined ? String(value.minPrice) : '',
  )
  const [maxPriceInput, setMaxPriceInput] = useState(
    value.maxPrice !== undefined ? String(value.maxPrice) : '',
  )
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setMinPriceInput(value.minPrice !== undefined ? String(value.minPrice) : '')
    setMaxPriceInput(value.maxPrice !== undefined ? String(value.maxPrice) : '')
  }, [value.minPrice, value.maxPrice])

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  function scheduleNumberCommit(fn: () => void) {
    if (!instant) {
      fn()
      return
    }
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(fn, 450)
  }

  function commitNow(patch: Partial<ListingSearchParams>) {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    onChange({ ...value, ...patch, page: 1 })
  }

  function parseOptionalNumber(raw: string): number | undefined {
    const trimmed = raw.trim()
    if (!trimmed) return undefined
    const parsed = Number(trimmed)
    return Number.isNaN(parsed) || parsed < 0 ? undefined : parsed
  }

  function setAttr(
    key: string,
    attrValue: string | number | boolean | undefined,
  ) {
    const nextAttrs = { ...(value.attrs ?? {}) }
    if (attrValue === undefined || attrValue === '' || attrValue === false) {
      delete nextAttrs[key]
    } else {
      nextAttrs[key] = attrValue
    }
    commitNow({
      attrs: Object.keys(nextAttrs).length > 0 ? nextAttrs : undefined,
    })
  }

  const currentCat = categoryContext?.current
  const children = categoryContext?.children ?? []
  const hasFacetChoices = Boolean(value.q && categoryFacets.length > 0)
  const hasDrilldownChoices = !value.q && children.length > 0
  const showCategorySection = hasFacetChoices || hasDrilldownChoices

  const filterableAttributes = (currentCat?.attributes ?? []).filter(
    (attr) => attr.filterable,
  )

  const cityItems: OptionItem[] = cities.map((city) => ({
    label: city,
    value: city,
  }))
  const selectedCity =
    cityItems.find((item) => item.value === value.city) ?? null

  const hasActiveFilters = Boolean(
    value.city ||
    value.minPrice !== undefined ||
    value.maxPrice !== undefined ||
    (value.attrs && Object.keys(value.attrs).length > 0) ||
    (value.q && value.category),
  )

  return (
    <div className="flex flex-col gap-6">
      {showCategorySection ? (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-foreground">Category</span>

          {hasFacetChoices ? (
            <div className="flex flex-col gap-0.5">
              <button
                type="button"
                onClick={() =>
                  commitNow({ category: undefined, attrs: undefined })
                }
                className={cn(
                  'flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors',
                  !value.category
                    ? 'bg-accent font-medium text-foreground'
                    : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                )}
              >
                <span>All categories</span>
                {!value.category ? (
                  <Check className="size-3.5 shrink-0" />
                ) : null}
              </button>

              {categoryFacets.map((cat) => {
                const isSelected = value.category === cat.slug
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      commitNow({
                        category: isSelected ? undefined : cat.slug,
                        attrs: undefined,
                      })
                    }
                    className={cn(
                      'flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors',
                      isSelected
                        ? 'bg-accent font-medium text-foreground'
                        : 'text-foreground/80 hover:bg-accent/60 hover:text-foreground',
                    )}
                  >
                    <span className="truncate">{cat.name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                      {cat.count}
                    </span>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              {currentCat ? (
                <div className="rounded-lg bg-accent/70 px-2.5 py-1.5 text-sm font-medium text-foreground">
                  {currentCat.name}
                </div>
              ) : null}
              <div
                className={cn(
                  'flex flex-col gap-0.5',
                  currentCat && 'ml-2 border-l border-border pl-2.5',
                )}
              >
                {children.map((child) => (
                  <button
                    key={child.id}
                    type="button"
                    onClick={() =>
                      commitNow({ category: child.slug, attrs: undefined })
                    }
                    className="rounded-lg px-2 py-1.5 text-left text-sm text-foreground/80 transition-colors hover:bg-accent hover:text-foreground"
                  >
                    {child.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-foreground">City</span>
        <Combobox
          items={cityItems}
          value={selectedCity}
          onValueChange={(item) => {
            const next = item
            commitNow({ city: next ? next.value : undefined })
          }}
        >
          <ComboboxInput
            placeholder="All cities"
            showClear
            aria-label="City"
            className="bg-card"
          />
          <ComboboxPopup>
            <ComboboxEmpty>No matching city</ComboboxEmpty>
            <ComboboxList>
              {(item: OptionItem) => (
                <ComboboxItem key={item.value} value={item}>
                  {item.label}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxPopup>
        </Combobox>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-foreground">Price</span>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            min={0}
            value={minPriceInput}
            onChange={(e) => {
              const next = e.target.value
              setMinPriceInput(next)
              scheduleNumberCommit(() =>
                onChange({
                  ...value,
                  minPrice: parseOptionalNumber(next),
                  page: 1,
                }),
              )
            }}
            onBlur={() => {
              const parsed = parseOptionalNumber(minPriceInput)
              if (instant && parsed !== value.minPrice) {
                commitNow({ minPrice: parsed })
              }
            }}
            placeholder="From"
            aria-label="Minimum price"
            className="bg-card"
          />
          <Input
            type="number"
            min={0}
            value={maxPriceInput}
            onChange={(e) => {
              const next = e.target.value
              setMaxPriceInput(next)
              scheduleNumberCommit(() =>
                onChange({
                  ...value,
                  maxPrice: parseOptionalNumber(next),
                  page: 1,
                }),
              )
            }}
            onBlur={() => {
              const parsed = parseOptionalNumber(maxPriceInput)
              if (instant && parsed !== value.maxPrice) {
                commitNow({ maxPrice: parsed })
              }
            }}
            placeholder="To"
            aria-label="Maximum price"
            className="bg-card"
          />
        </div>
      </div>

      {filterableAttributes.map((attr) => (
        <DynamicAttributeField
          key={attr.key}
          attr={attr}
          attrs={value.attrs ?? {}}
          onSetAttr={setAttr}
        />
      ))}

      {instant && hasActiveFilters ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="justify-start px-0 text-muted-foreground hover:bg-transparent hover:text-foreground"
        >
          Reset filters
        </Button>
      ) : null}
    </div>
  )
}

type DynamicAttributeFieldProps = {
  attr: AttributeDefinition
  attrs: Record<string, string | number | boolean>
  onSetAttr: (key: string, value: string | number | boolean | undefined) => void
}

function DynamicAttributeField({
  attr,
  attrs,
  onSetAttr,
}: DynamicAttributeFieldProps) {
  const labelText = attr.unit ? `${attr.label} (${attr.unit})` : attr.label

  if (attr.type === 'select' && attr.options) {
    const useCombobox = attr.searchable || attr.options.length > 6

    if (useCombobox) {
      const optionItems: OptionItem[] = attr.options.map((opt) => ({
        label: opt,
        value: opt,
      }))
      const currentVal =
        typeof attrs[attr.key] === 'string'
          ? (attrs[attr.key] as string)
          : undefined
      const selected =
        optionItems.find((item) => item.value === currentVal) ?? null

      return (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-foreground">
            {labelText}
          </span>
          <Combobox
            items={optionItems}
            value={selected}
            onValueChange={(item) => {
              const next = item
              onSetAttr(attr.key, next ? next.value : undefined)
            }}
          >
            <ComboboxInput
              placeholder={`Any ${attr.label.toLowerCase()}`}
              showClear
              aria-label={labelText}
              className="bg-card"
            />
            <ComboboxPopup>
              <ComboboxEmpty>
                No matching {attr.label.toLowerCase()}
              </ComboboxEmpty>
              <ComboboxList>
                {(item: OptionItem) => (
                  <ComboboxItem key={item.value} value={item}>
                    {item.label}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxPopup>
          </Combobox>
        </div>
      )
    }

    const items = [
      { label: 'Any', value: ANY_SELECT_VALUE },
      ...attr.options.map((opt) => ({ label: opt, value: opt })),
    ]
    const current =
      typeof attrs[attr.key] === 'string'
        ? (attrs[attr.key] as string)
        : ANY_SELECT_VALUE

    return (
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-foreground">{labelText}</span>
        <Select
          items={items}
          value={current}
          onValueChange={(next) => {
            onSetAttr(
              attr.key,
              !next || next === ANY_SELECT_VALUE ? undefined : next,
            )
          }}
        >
          <SelectTrigger aria-label={labelText} className="w-full bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectPopup>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectPopup>
        </Select>
      </div>
    )
  }

  if (attr.type === 'boolean') {
    const checked = attrs[attr.key] === true || attrs[attr.key] === 'true'
    return (
      <label className="flex cursor-pointer items-center justify-between gap-3 py-1">
        <span className="text-sm font-medium text-foreground">{labelText}</span>
        <Switch
          checked={checked}
          onCheckedChange={(next) =>
            onSetAttr(attr.key, next ? true : undefined)
          }
        />
      </label>
    )
  }

  if (attr.type === 'number') {
    const minKey = `${attr.key}_min`
    const maxKey = `${attr.key}_max`
    const minVal = attrs[minKey] !== undefined ? String(attrs[minKey]) : ''
    const maxVal = attrs[maxKey] !== undefined ? String(attrs[maxKey]) : ''

    return (
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-foreground">{labelText}</span>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            defaultValue={minVal}
            onBlur={(e) => {
              const raw = e.target.value.trim()
              const num = raw ? Number(raw) : undefined
              onSetAttr(
                minKey,
                num !== undefined && !Number.isNaN(num) ? num : undefined,
              )
            }}
            placeholder="From"
            aria-label={`${labelText} minimum`}
            className="bg-card"
          />
          <Input
            type="number"
            defaultValue={maxVal}
            onBlur={(e) => {
              const raw = e.target.value.trim()
              const num = raw ? Number(raw) : undefined
              onSetAttr(
                maxKey,
                num !== undefined && !Number.isNaN(num) ? num : undefined,
              )
            }}
            placeholder="To"
            aria-label={`${labelText} maximum`}
            className="bg-card"
          />
        </div>
      </div>
    )
  }

  return null
}
