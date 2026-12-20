import { $ } from '@wdio/globals';

// El resource-id llega igual al testID (sin prefijo de paquete), así que se usa el
// selector nativo de UiAutomator2 y no el atajo `id=` de WebdriverIO.
const quote = (s: string) => `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

export const byTestId = (id: string) => $(`android=new UiSelector().resourceId(${quote(id)})`);

export const byText = (text: string) => $(`android=new UiSelector().text(${quote(text)})`);
