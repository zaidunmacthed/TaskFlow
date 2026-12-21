
import { useEffect } from 'react';

function Toast({ message, type = 'success', onClose }) {
    useEffect(() => {
        if (!message) return;

        const timer = setTimeout(() => {
            onClose();
        }, 3000);

        return () => clearTimeout(timer);
    }, [message, onClose]);

    if (!message) return null;

    const styles = {
        success: 'bg-green-500/15 border-green-500/30 text-green-400',
        error: 'bg-red-500/15 border-red-500/30 text-red-400'
    };

    return (
        <div className={`fixed top-5 right-5 z-50 border rounded-xl px-5 py-4 shadow-xl ${styles[type]}`}>
            <div className="flex items-center gap-4">
                <p>{message}</p>

                <button
                    onClick={onClose}
                    className="text-white/70 hover:text-white"
                >
                    ✕
                </button>
            </div>
        </div>
    );
}

export default Toast;
