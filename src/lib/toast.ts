import { CheckCircle2, Info, TriangleAlert, XCircle } from 'lucide-react'
import { createElement } from 'react'
import { toast as sonnerToast } from 'sonner'

interface ToastOptions {
  description?: string
  duration?: number
}

const iconClass = 'size-[18px]'

function success(message: string, options?: ToastOptions) {
  return sonnerToast.success(message, {
    ...options,
    icon: createElement(CheckCircle2, {
      className: `${iconClass} text-success`,
      'aria-hidden': true,
    }),
  })
}

function error(message: string, options?: ToastOptions) {
  return sonnerToast.error(message, {
    ...options,
    icon: createElement(XCircle, {
      className: `${iconClass} text-destructive`,
      'aria-hidden': true,
    }),
  })
}

function warning(message: string, options?: ToastOptions) {
  return sonnerToast.warning(message, {
    ...options,
    icon: createElement(TriangleAlert, {
      className: `${iconClass} text-warning`,
      'aria-hidden': true,
    }),
  })
}

function info(message: string, options?: ToastOptions) {
  return sonnerToast.info(message, {
    ...options,
    icon: createElement(Info, {
      className: `${iconClass} text-info`,
      'aria-hidden': true,
    }),
  })
}

function message(text: string, options?: ToastOptions) {
  return sonnerToast(text, options)
}

/** 统一 Toast 出口：success / error / warning / info / message */
export const toast = {
  success,
  error,
  warning,
  info,
  message,
}
