// Imprime el sha256 del APK instalado: `npm --prefix e2e run apk:hash`.
// Se corre antes y después de cada serie de corridas (docs/3_STACK.md §6.2).
import { APP_PACKAGE, UDID } from '../config';
import { installedApkSha256 } from '../helpers/device';

console.log(`${new Date().toISOString()} ${UDID} ${APP_PACKAGE} sha256=${installedApkSha256()}`);
