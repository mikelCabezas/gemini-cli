/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { AuthType } from '@google/gemini-cli-core';
import { loadEnvironment, loadSettings } from './settings.js';

export async function validateAuthMethod(
  authMethod: string,
): Promise<string | null> {
  loadEnvironment(loadSettings().merged, process.cwd());
  if (authMethod === AuthType.USE_GEMINI) {
    const key = process.env['GEMINI_API_KEY'];
    if (!key) {
      return "No se encontró GEMINI_API_KEY.\nConfigura tu entorno con: export GEMINI_API_KEY='tu_clave'";
    }
    return null;
  }

  return 'Only GEMINI_API_KEY authentication is supported in this build.';
}
