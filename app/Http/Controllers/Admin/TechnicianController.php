<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreTechnicianRequest;
use App\Http\Requests\Admin\UpdateTechnicianRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class TechnicianController extends Controller
{
    public function index(): Response
    {
        $technicians = User::where('role', 'technician')
            ->withCount([
                'technicianOrders',
                'technicianOrders as active_orders_count' => fn ($query) => $query->whereNotIn('status', ['completed', 'cancelled']),
            ])
            ->orderBy('name')
            ->get(['id', 'name', 'email', 'phone', 'address', 'created_at']);

        return Inertia::render('admin/technicians/index', [
            'technicians' => $technicians,
        ]);
    }

    public function store(StoreTechnicianRequest $request): RedirectResponse
    {
        $data = $request->validated();

        User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role' => 'technician',
            'phone' => $data['phone'] ?? null,
            'address' => $data['address'] ?? null,
        ]);

        return back()->with('success', 'Akun teknisi berhasil ditambahkan.');
    }

    public function update(UpdateTechnicianRequest $request, User $technician): RedirectResponse
    {
        abort_unless($technician->isTechnician(), 404);

        $data = $request->validated();
        $payload = [
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'address' => $data['address'] ?? null,
        ];

        if (! empty($data['password'])) {
            $payload['password'] = Hash::make($data['password']);
        }

        $technician->update($payload);

        return back()->with('success', 'Data teknisi berhasil diperbarui.');
    }

    public function destroy(User $technician): RedirectResponse
    {
        abort_unless($technician->isTechnician(), 404);

        if ($technician->technicianOrders()->whereNotIn('status', ['completed', 'cancelled'])->exists()) {
            return back()->with('error', 'Teknisi tidak dapat dihapus karena masih menangani tiket servis aktif.');
        }

        $technician->delete();

        return back()->with('success', 'Akun teknisi berhasil dihapus.');
    }
}
