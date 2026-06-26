import React from 'react';
import {
  UNSTABLE_ToastRegion as ToastRegion,
  UNSTABLE_Toast as Toast,
  UNSTABLE_ToastQueue as ToastQueue,
  UNSTABLE_ToastContent as ToastContent,
  Text,
} from 'react-aria-components/Toast';
import { X } from 'lucide-react';
import { flushSync } from 'react-dom';
import { useLanguage } from '../Language/LanguageContext';
import './Toast.css';

const DEFAULT_TIMEOUT = 5000;

function normalizeMessage(value) {
  if (typeof value === 'string') {
    return value;
  }

  if (Array.isArray(value)) {
    return value.filter(Boolean).map(String).join(' ');
  }

  if (value && typeof value === 'object') {
    if (typeof value.message === 'string') {
      return value.message;
    }
    return JSON.stringify(value);
  }

  if (value === undefined || value === null) {
    return '';
  }

  return String(value);
}

// eslint-disable-next-line react-refresh/only-export-components -- Toast module: exports the shared queue alongside toast components.
export const queue = new ToastQueue({
  wrapUpdate(fn) {
    if (typeof document !== 'undefined' && 'startViewTransition' in document) {
      document.startViewTransition(() => {
        flushSync(fn);
      });
    } else {
      fn();
    }
  },
});

function enqueue(kind, message, options = {}) {
  const normalized = normalizeMessage(message);
  const title = typeof options.title === 'string' ? options.title : normalized;
  const description = typeof options.description === 'string' ? options.description : undefined;

  let timeout = DEFAULT_TIMEOUT;
  if (typeof options.autoClose === 'number') {
    timeout = options.autoClose;
  } else if (options.autoClose === false) {
    timeout = null;
  }

  if (typeof options.duration === 'number') {
    timeout = options.duration;
  }

  const config = typeof timeout === 'number' ? { timeout } : {};

  return queue.add(
    {
      kind,
      title,
      description,
      onClose: typeof options.onClose === 'function' ? options.onClose : null,
    },
    config
  );
}

function baseToast(message, options) {
  return enqueue('info', message, options);
}

baseToast.success = (message, options) => enqueue('success', message, options);
baseToast.error = (message, options) => enqueue('error', message, options);
baseToast.warning = (message, options) => enqueue('warning', message, options);
baseToast.warn = (message, options) => enqueue('warning', message, options);
baseToast.info = (message, options) => enqueue('info', message, options);

// eslint-disable-next-line react-refresh/only-export-components -- Toast module: exports the toast helper alongside toast components.
export const toast = baseToast;

function ToastCloseButton({ label }) {
  return (
    <button slot="close" aria-label={label} type="button" className="react-aria-Button toast-close-btn">
      <X size={16} />
    </button>
  );
}

export function MyToast(props) {
  return <Toast {...props} />;
}

export function MyToastRegion() {
  const { t } = useLanguage();

  return (
    <ToastRegion queue={queue}>
      {({ toast: item }) => (
        <MyToast
          toast={item}
          data-type={item.content.kind}
          className="react-aria-Toast"
          style={{ viewTransitionName: String(item.key) }}
        >
          <ToastContent className="react-aria-ToastContent">
            <Text slot="title">{item.content.title}</Text>
            {item.content.description ? <Text slot="description">{item.content.description}</Text> : null}
          </ToastContent>
          <ToastCloseButton label={t('Fermer', 'Close', 'اغلاق')} />
        </MyToast>
      )}
    </ToastRegion>
  );
}
