import { Fragment, isValidElement } from 'react';

/**
 * Minimal local shim for `react-is` required by `recharts` when `react-is`
 * is not hoisted as a separate package in an offline environment.
 */
export function isFragment(object: unknown): boolean {
  return isValidElement(object) && object.type === Fragment;
}

export default {
  isFragment,
};
