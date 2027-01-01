import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';

const icons = { success: CircleCheck, error: CircleAlert, info: Info };

// Thông báo nổi sau thao tác. Thành công tự ẩn sau 4 giây, lỗi giữ đến khi người dùng đóng.
export function Toast({ message, tone = 'success', onClose }) {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!message || tone === 'error') return;
    const timer = setTimeout(() => close.current(), tone === 'info' ? 6000 : 4000);
    return () => clearTimeout(timer);
  }, [message, tone]);
  if (!message) return null;
  const Icon = icons[tone];
  return createPortal(<div className={'toast toast--' + tone} role={tone === 'error' ? 'alert' : 'status'}>
    <Icon size={22} aria-hidden="true" />
    <p>{message}</p>
    <button type="button" aria-label="Đóng thông báo" onClick={() => close.current()}><X size={18} aria-hidden="true" /></button>
  </div>, document.body);
}
