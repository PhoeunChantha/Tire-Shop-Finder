import { Role } from '@/types';
import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function useRolesIndex() {
    const { t } = useTranslation();
    const [editingRole, setEditingRole] = useState<Role | null>(null);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [deletingRole, setDeletingRole] = useState<Role | null>(null);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);

    const { delete: destroy, processing: deleting } = useForm();

    const handleRoleCreated = () => {
        // Let Inertia handle the navigation naturally
    };

    const handleRoleUpdated = () => {
        // Let Inertia handle the navigation naturally
    };

    const handleRoleDeleted = () => {
        // Let Inertia handle the navigation naturally
    };

    const openEditModal = (role: Role) => {
        setEditingRole(role);
        setEditModalOpen(true);
    };

    const openDeleteModal = (role: Role) => {
        setDeletingRole(role);
        setDeleteModalOpen(true);
    };

    const handleDeleteConfirm = () => {
        if (!deletingRole) return;

        destroy(route('roles.destroy', deletingRole.id), {
            preserveScroll: true,
            onSuccess: () => {
                setDeleteModalOpen(false);
                setDeletingRole(null);
                handleRoleDeleted();
            },
            onError: (errors) => {
                console.log('Delete errors:', errors);
            },
        });
    };

    const getRoleActions = (role: Role) => [
        {
            key: 'edit',
            label: t('ap_edit'),
            onClick: (role: Role) => {
                openEditModal(role);
            },
            variant: 'outline',
        },
        {
            key: 'delete',
            label: t('ap_delete'),
            onClick: (role: Role) => {
                openDeleteModal(role);
            },
            variant: 'outline',
            className: 'text-red-600 hover:text-red-700',
            // disabled: role.name === 'super-admin'
        },
    ];

    // Filter configuration for the DataTableFilter component
    const filterConfig = {
        search: {
            enabled: true,
            placeholder: t('ap_search_roles'),
            debounce: 300,
        },
        perPage: {
            enabled: true,
            default: 10,
        },
    };

    return {
        editingRole,
        setEditingRole,
        editModalOpen,
        setEditModalOpen,
        deletingRole,
        setDeletingRole,
        deleteModalOpen,
        setDeleteModalOpen,
        deleting,
        handleDeleteConfirm,
        handleRoleCreated,
        handleRoleUpdated,
        getRoleActions,
        filterConfig,
    };
}
