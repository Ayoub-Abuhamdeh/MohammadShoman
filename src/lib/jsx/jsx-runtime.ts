/**
 * Every number on the site is shown in Arabic numerals (٠١٢٣…), at the author's request.
 * vite.config.ts points JSX here: this is React's own runtime, with the digits changed in shown text
 * (and in the text read aloud) on its way to the page. The data and the logic keep ordinary digits.
 * Text drawn on a canvas or copied does not pass here: it calls toEastern itself.
 */
import type { ElementType, Key } from 'react';
import * as R from 'react/jsx-runtime';
import { toEastern } from '../arabic';

type Props = Record<string, unknown>;
const TEXT_PROPS = ['aria-label', 'alt', 'placeholder'];

const shown = (x: unknown): unknown =>
  typeof x === 'number' || typeof x === 'string' ? toEastern(x) : Array.isArray(x) ? x.map(shown) : x;

export function arabicProps(type: ElementType, props: Props): Props {
  if (type === 'style' || type === 'script') return props;
  let out = props;
  const set = (k: string, v: unknown) => { if (v !== props[k]) { if (out === props) out = { ...props }; out[k] = v; } };
  const kids = props.children;
  // an array is copied only when it holds text, so React still sees the lists it already checked for keys
  if (!Array.isArray(kids) || kids.some((k) => typeof k === 'number' || typeof k === 'string')) set('children', shown(kids));
  for (const k of TEXT_PROPS) if (typeof props[k] === 'string') set(k, toEastern(props[k] as string));
  if (typeof type === 'string' && typeof props.title === 'string') set('title', toEastern(props.title)); // on our own components, title is data
  return out;
}

export const Fragment = R.Fragment;
export const jsx = (type: ElementType, props: Props, key?: Key) => R.jsx(type, arabicProps(type, props), key);
export const jsxs = (type: ElementType, props: Props, key?: Key) => R.jsxs(type, arabicProps(type, props), key);
