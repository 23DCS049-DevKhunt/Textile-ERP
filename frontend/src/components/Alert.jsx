import React from 'react';
import { AlertCircle, CheckCircle, AlertTriangle, Info, X } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Alert({ type = 'info', title, message, onClose, autoClose = true }) {
  React.useEffect(() => {
    if (autoClose) {
      const timer = setTimeout(onClose, 5000);
      return () => clearTimeout(timer);
    }
  }, [autoClose, onClose]);

  const configs = {
    success: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-800', icon: CheckCircle, textColor: 'text-green-600' },
    error: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-800', icon: AlertCircle, textColor: 'text-red-600' },
    warning: { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-800', icon: AlertTriangle, textColor: 'text-yellow-600' },
    info: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-800', icon: Info, textColor: 'text-blue-600' }
  };

  const config = configs[type];
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className={`${config.bg} ${config.border} border rounded-lg p-4 flex items-start gap-3`}
    >
      <Icon className={`${config.textColor} flex-shrink-0 mt-0.5`} size={20} />
      <div className="flex-1">
        {title && <h3 className={`font-semibold ${config.text}`}>{title}</h3>}
        {message && <p className={`text-sm ${config.text}`}>{message}</p>}
      </div>
      <button onClick={onClose} className={`${config.textColor} hover:opacity-70`}>
        <X size={18} />
      </button>
    </motion.div>
  );
}
