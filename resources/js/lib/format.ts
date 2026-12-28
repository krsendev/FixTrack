export const formatRupiah = (value: number | string | null | undefined): string => {
    if (value === null || value === undefined || value === '') {
        return '-';
    }

    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value));
};

export const formatDateTime = (value: string | null | undefined): string => {
    if (!value) {
        return '-';
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(value));
};

export const formatDate = (value: string | null | undefined): string => {
    if (!value) {
        return '-';
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(new Date(value));
};

export const STATUS_OPTIONS = [
    { value: 'all', label: 'Semua Status' },
    { value: 'pending', label: 'Menunggu Antrean' },
    { value: 'diagnosing', label: 'Sedang Didiagnosa' },
    { value: 'waiting_approval', label: 'Menunggu Persetujuan' },
    { value: 'in_progress', label: 'Sedang Dikerjakan' },
    { value: 'ready_for_pickup', label: 'Siap Diambil' },
    { value: 'completed', label: 'Selesai' },
    { value: 'cancelled', label: 'Dibatalkan' },
] as const;

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
    cash: 'Tunai',
    transfer: 'Transfer Bank',
    qris: 'QRIS',
};

export const ROLE_LABELS: Record<string, string> = {
    admin: 'Admin / Kasir',
    technician: 'Teknisi',
    customer: 'Pelanggan',
};

export const APPROVAL_LABELS: Record<string, string> = {
    pending: 'Menunggu Keputusan',
    approved: 'Disetujui',
    rejected: 'Ditolak',
};
