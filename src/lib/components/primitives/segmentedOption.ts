export interface LgSegmentedOption<T extends string | number = string | number> {
  value: T
  label: string
  disabled?: boolean
  id?: string
  ariaControls?: string
  badge?: string | number
}
