import { User } from '@/types';
import { useForm } from '@inertiajs/react';
import { Shield } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function useUsersIndex() {
    const { t } = useTranslation();
    const [deletingUser, setDeletingUser] = useState<User | null>(null);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);

    const { delete: destroy, processing: deleting } = useForm();

    const handleUserDeleted = () => {
        window.location.reload();
    };

    const openDeleteModal = (user: User) => {
        setDeletingUser(user);
        setDeleteModalOpen(true);
    };

    const handleDeleteConfirm = () => {
        if (!deletingUser) return;

        destroy(route('users.destroy', deletingUser.id), {
            preserveScroll: true,
            onSuccess: () => {
                setDeleteModalOpen(false);
                setDeletingUser(null);
                handleUserDeleted();
            },
            onError: (errors) => {
                console.log('Delete errors:', errors);
            },
        });
    };

    // Define actions for each user row
    const getUserActions = (user: User) => [
        {
            key: 'view',
            label: t('ap_view'),
            href: route('users.show', user.id),
            variant: 'outline',
        },
        {
            key: 'edit',
            label: t('ap_edit'),
            href: route('users.edit', user.id),
            variant: 'outline',
        },
        {
            key: 'delete',
            label: t('ap_delete'),
            onClick: (user: User) => {
                openDeleteModal(user);
            },
            variant: 'outline',
            className: 'text-red-600 hover:text-red-700',
        },
    ];

    // Filter configuration for the DataTableFilter component
    const filterConfig = {
        search: {
            enabled: true,
            placeholder: t('ap_search_users'),
            debounce: 300,
        },
        perPage: {
            enabled: true,
            default: 10,
        },
        quickFilters: [
            {
                key: 'email_verified',
                type: 'select',
                placeholder: t('ap_email_status'),
                icon: Shield,
                options: [
                    { value: '', label: t('ap_all_users') },
                    { value: '1', label: t('ap_verified') },
                    { value: '0', label: t('ap_unverified') },
                ],
            },
        ],
        advancedFilters: [
            {
                key: 'created_date',
                type: 'date_range',
                placeholder: t('ap_registration_date'),
            },
        ],
    };

    return {
        deletingUser,
        deleteModalOpen,
        setDeleteModalOpen,
        deleting,
        handleDeleteConfirm,
        getUserActions,
        filterConfig,
    };
}
