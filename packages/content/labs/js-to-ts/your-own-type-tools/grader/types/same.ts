type Equal<A, B> =
  (<X>() => X extends A ? 1 : 2) extends <X>() => X extends B ? 1 : 2 ? true : false

/** Written out property by property, so two ways to build one shape count as the same. */
type Flat<T> = T extends ((...args: never[]) => unknown) | Promise<unknown>
  ? T
  : T extends object
    ? { [Key in keyof T]: T[Key] }
    : T

/** true when both types are exactly the same. If not, the compiler's message spells out Got. */
export type Same<Got, Want> =
  Equal<Flat<Got>, Flat<Want>> extends true ? true : { 'your type gives': Flat<Got> }
