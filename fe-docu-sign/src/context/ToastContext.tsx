'use client'

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Card, Text, Flex, Button } from '@radix-ui/themes';
import { Cross2Icon, CheckCircledIcon } from '@radix-ui/react-icons';

interface ToastMessage {
    id: number;
    title: string;
    description?: ReactNode;
    type: 'success' | 'error' | 'info';
}

interface ToastContextType {
    showToast: (title: string, options?: { description?: ReactNode, type?: 'success' | 'error' | 'info', duration?: number }) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider = ({ children }: { children: ReactNode }) => {
    const [toasts, setToasts] = useState<ToastMessage[]>([]);

    const showToast = useCallback((title: string, options: { description?: ReactNode, type?: 'success' | 'error' | 'info', duration?: number } = {}) => {
        const id = Date.now();
        const newToast: ToastMessage = {
            id,
            title,
            description: options.description,
            type: options.type || 'info',
        };

        setToasts((prev) => [...prev, newToast]);

        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, options.duration || 5000);
    }, []);

    const removeToast = (id: number) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <div style={{ position: 'fixed', bottom: '20px', right: '20px', display: 'flex', flexDirection: 'column', gap: '10px', zIndex: 1000 }}>
                {toasts.map((toast) => (
                    <Card key={toast.id} style={{ width: '300px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' }}>
                        <Flex gap="3" align="start">
                            <CheckCircledIcon color="green" width="20" height="20" style={{ marginTop: '2px' }} />
                            <Flex direction="column" flexGrow="1">
                                <Text weight="bold" size="2">{toast.title}</Text>
                                {toast.description && (
                                    <Text size="2" color="gray">{toast.description}</Text>
                                )}
                            </Flex>
                            <Button variant="ghost" color="gray" size="1" onClick={() => removeToast(toast.id)}>
                                <Cross2Icon />
                            </Button>
                        </Flex>
                    </Card>
                ))}
            </div>
        </ToastContext.Provider>
    );
};

export const useToast = () => {
    const context = useContext(ToastContext);
    if (context === undefined) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
};
