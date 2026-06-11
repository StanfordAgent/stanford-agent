import chalk from 'chalk';
import { loadConfig, setConfig, resetConfig, printConfig } from '../utils/config.js';

export async function configCommand(
  key?: string,
  value?: string,
  options: { list?: boolean; reset?: boolean } = {},
): Promise<void> {
  if (options.list || (!key && !value)) {
    const cfg = await loadConfig();
    printConfig(cfg);
    return;
  }

  if (!key) {
    console.error(chalk.red('Provide a config key. Example: sagent config relay.enabled true'));
    process.exit(1);
  }

  if (options.reset) {
    await resetConfig(key);
    console.log(chalk.green(`✓ Reset ${chalk.bold(key)} to default.`));
    return;
  }

  if (value === undefined) {
    // Get mode
    const cfg = await loadConfig();
    const v = getNestedValue(cfg, key);
    if (v === undefined) {
      console.error(chalk.red(`Unknown key: ${key}`));
      process.exit(1);
    }
    console.log(JSON.stringify(v));
    return;
  }

  // Set mode
  await setConfig(key, parseValue(value));
  console.log(chalk.green(`✓ ${chalk.bold(key)} = ${chalk.cyan(value)}`));
}

function parseValue(v: string): unknown {
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^\d+$/.test(v)) return parseInt(v, 10);
  return v;
}

function getNestedValue(obj: Record<string, unknown>, dotPath: string): unknown {
  return dotPath.split('.').reduce<unknown>((cur, k) => {
    if (cur && typeof cur === 'object') return (cur as Record<string, unknown>)[k];
    return undefined;
  }, obj);
}
