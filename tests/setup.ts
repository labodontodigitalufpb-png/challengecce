import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
afterEach(cleanup);
if(typeof window!=='undefined')window.scrollTo = vi.fn();
if(typeof HTMLDialogElement!=='undefined')HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
if(typeof HTMLDialogElement!=='undefined')HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); this.dispatchEvent(new Event('close')); };
