/** The same as jsx-runtime.ts, for `npm run dev`. */
import type { ElementType } from 'react';
import * as R from 'react/jsx-dev-runtime';
import { arabicProps } from './jsx-runtime';

type Dev = (type: ElementType, props: Record<string, unknown>, ...rest: unknown[]) => unknown;
const base = (R as unknown as { jsxDEV: Dev }).jsxDEV;

export const Fragment = R.Fragment;
export const jsxDEV: Dev = (type, props, ...rest) => base(type, arabicProps(type, props), ...rest);
