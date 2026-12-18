export type UserRole = "admin" | "technician" | "customer";

export type User = {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    phone?: string;
    address?: string | null;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
};
