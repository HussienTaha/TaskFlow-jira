import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const configDir = path.dirname(fileURLToPath(import.meta.url))
const envPath = path.resolve(configDir, '.env')

export function loadEnv() {
  dotenv.config({ path: envPath })
}
