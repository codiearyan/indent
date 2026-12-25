# Types for values

## What you will be able to do

The order sheet makes sense now, so Imogen has a second file for you: the order form. Everything a customer types into it reaches the code as text, even the number of tins. Nothing is broken this time: nothing is written yet. By the end of it you will be able to:

- name the three simplest types, and pick the right one for a value
- turn text into a number, a number into text, and a question into true or false
- tell which mistakes the compiler catches for you, and which one it cannot

## The request from Bryn

> **Bryn:** On Monday the stock page told me we have 4003 tins of Hearth Assam. I counted. We have forty-three, and one of them is full of biscuits. Imogen says everything on the form is text and nobody told the code. Could the numbers be numbers, please?

All five tasks are in `src/order-form.ts`.

## Three types for simple values

Most values in a program are one of three kinds:

- `string` is text: `'cheese'`, `''`, and also `'125'`
- `number` is any number, whole or not: `125`, `2.5`, `-3`
- `boolean` is `true` or `false`

```ts
const flavour: string = 'cheese'
const sconesBaked: number = 12
const soldOut: boolean = false
```

The names are lowercase. `String` with a capital is something else.

Leave the type out, and the compiler works it out from the value. That is called **inference**, and it is usually right. Point at a name in the editor to see what it chose. So why write a type? Because it says what you *meant*. When the value turns out to be something else, the compiler can tell you. In this issue you write every type, to learn the shape.

## From text to number, and back

Say a form sends `typedScones`, and it holds `'8'`. That is a `string`, and the compiler refuses to do sums with it:

```
src/scones.ts:4:22 - error TS2362: The left-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.

4 const half: number = typedScones / 2
                       ~~~~~~~~~~~
```

What stands before the `/` has to be a number, and `Number` makes one:

```ts
const half: number = Number(typedScones) / 2 // 4
```

`Number('')` is `0`. `Number('eight')` is `NaN`, "not a number". Its type is `number` all the same, so the compiler lets it pass.

The other way round, `toFixed` turns a number into text with a fixed number of digits after the point:

```ts
const weight: string = (7 / 2).toFixed(2) // '3.50'
```

A comparison gives you a `boolean`, and you can keep it like any other value. `&&` joins two of them, as in an `if`:

```ts
const bigTray: boolean = Number(typedScones) > 5 // true
```

Make the number first here as well. Two texts are compared the way a dictionary orders words, one character at a time, so `'12' > '5'` is `false`. The compiler allows it: comparing texts is normal.

## The plus sign that glues

Most operators refuse text. `+` does not: `'8' + 4` is `'84'`. That is good JavaScript, so if you write no type, the compiler works out `string` and stays silent. Write what you meant, and it speaks up:

```
src/scones.ts:5:7 - error TS2322: Type 'string' is not assignable to type 'number'.

5 const total: number = typedScones + 4
        ~~~~~
```

The marks are under the name, but the cause is on the right: something there is still text. Turn it into a number **before** the `+`. This is too late:

```ts
const total: number = Number(typedScones + 4) // 84
```

The type is right and the count is nonsense. The compiler checks what kind of value you have, not whether the sum is the one you wanted. So run your code and look at the answer too.

## Your work in this issue

At the top of `src/order-form.ts` is what the customer and Bryn typed in. Under each `// Task` you write the lines yourself, from `export const` to the value, and then you remove the `//` in front of the `console.log` to see the result.

Use only the names above `// Task 1`, not a value you made in another task: Check reads each task by itself, and puts other orders into the form. Run `npm run types` first and `node src/order-form.ts` second.
