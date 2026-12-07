import { builtinEnvironments, type Environment } from 'vitest/environments';

/**
 * Vitest 3.x installs jsdom's AbortSignal/AbortController over Node's native
 * globals. Node 24's undici fetch validates signals against the native class it
 * captured at module load, so MSW request interception throws
 * "Expected signal to be an instance of AbortSignal".
 *
 * Restoring the native implementations after jsdom setup keeps the pipeline
 * consistent without touching production code.
 *
 * @see https://github.com/vitest-dev/vitest/issues/8374
 */
const jsdom = builtinEnvironments.jsdom;

const environment: Environment = {
  ...jsdom,
  async setup(global, options) {
    const nativeAbortSignal = global.AbortSignal;
    const nativeAbortController = global.AbortController;

    const result = await jsdom.setup(global, options);

    global.AbortSignal = nativeAbortSignal;
    global.AbortController = nativeAbortController;

    return result;
  },
};

export default environment;
