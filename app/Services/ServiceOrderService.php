<?php

namespace App\Services;

use App\Models\ServiceLog;
use App\Models\ServiceOrder;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ServiceOrderService
{
    public function generateTicketCode(): string
    {
        $prefix = 'SRV-'.now()->format('Ymd').'-';

        $latestCode = ServiceOrder::where('ticket_code', 'like', $prefix.'%')
            ->orderByDesc('ticket_code')
            ->value('ticket_code');

        $nextNumber = 1;
        if ($latestCode) {
            $suffix = (int) substr($latestCode, strlen($prefix));
            $nextNumber = $suffix + 1;
        }

        return $prefix.str_pad((string) $nextNumber, 3, '0', STR_PAD_LEFT);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function createOrder(User $customer, array $data, User $actor, string $initialNote = 'Tiket servis baru berhasil dibuat dan menunggu penugasan teknisi.'): ServiceOrder
    {
        return DB::transaction(function () use ($customer, $data, $actor, $initialNote) {
            $order = ServiceOrder::create([
                'ticket_code' => $this->generateTicketCode(),
                'customer_id' => $customer->id,
                'technician_id' => $data['technician_id'] ?? null,
                'device_category_id' => $data['device_category_id'],
                'device_brand' => $data['device_brand'],
                'device_model' => $data['device_model'],
                'serial_number' => $data['serial_number'] ?? null,
                'problem_description' => $data['problem_description'],
                'approval_status' => 'pending',
                'status' => ! empty($data['technician_id']) ? 'diagnosing' : 'pending',
                'warranty_days' => $data['warranty_days'] ?? 30,
            ]);

            $this->addProgressLog(
                $order,
                $actor,
                ! empty($data['technician_id'])
                    ? 'Unit diterima (walk-in) dan langsung ditugaskan ke teknisi untuk diagnosa.'
                    : $initialNote,
            );

            return $order;
        });
    }

    public function assignTechnician(ServiceOrder $order, User $technician, User $admin, ?string $note = null): ServiceOrder
    {
        if (! $technician->isTechnician()) {
            throw ValidationException::withMessages([
                'technician_id' => 'Pengguna yang dipilih bukan teknisi.',
            ]);
        }

        if (in_array($order->status, ['completed', 'cancelled'], true)) {
            throw ValidationException::withMessages([
                'technician_id' => 'Tiket yang sudah selesai atau dibatalkan tidak dapat diubah teknisinya.',
            ]);
        }

        return DB::transaction(function () use ($order, $technician, $admin, $note) {
            $nextStatus = $order->status === 'pending' ? 'diagnosing' : $order->status;

            $order->update([
                'technician_id' => $technician->id,
                'status' => $nextStatus,
            ]);

            $logNote = $note ?: "Teknisi {$technician->name} ditugaskan untuk menangani perangkat.";
            $this->addProgressLog($order, $admin, $logNote);

            return $order->fresh();
        });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function submitDiagnosis(ServiceOrder $order, User $technician, array $data): ServiceOrder
    {
        if (! in_array($order->status, ['diagnosing', 'waiting_approval'], true)) {
            throw ValidationException::withMessages([
                'diagnosis_notes' => 'Diagnosa hanya dapat diisi saat status sedang didiagnosa atau menunggu persetujuan.',
            ]);
        }

        return DB::transaction(function () use ($order, $technician, $data) {
            $order->update([
                'diagnosis_notes' => $data['diagnosis_notes'],
                'estimated_cost' => $data['estimated_cost'],
                'estimated_completion_at' => $data['estimated_completion_at'] ?? null,
                'approval_status' => 'pending',
                'status' => 'waiting_approval',
            ]);

            $formattedCost = 'Rp '.number_format((float) $data['estimated_cost'], 0, ',', '.');
            $this->addProgressLog(
                $order,
                $technician,
                "Diagnosa selesai. Estimasi biaya {$formattedCost}. Menunggu persetujuan pelanggan.",
            );

            return $order->fresh();
        });
    }

    public function respondApproval(ServiceOrder $order, User $customer, bool $approved, ?string $note = null): ServiceOrder
    {
        if ($order->status !== 'waiting_approval') {
            throw ValidationException::withMessages([
                'approval' => 'Tiket ini tidak sedang menunggu persetujuan biaya.',
            ]);
        }

        return DB::transaction(function () use ($order, $customer, $approved, $note) {
            $order->update([
                'approval_status' => $approved ? 'approved' : 'rejected',
                'status' => $approved ? 'in_progress' : 'cancelled',
            ]);

            $defaultNote = $approved
                ? 'Pelanggan menyetujui estimasi biaya. Perbaikan segera dimulai.'
                : 'Pelanggan menolak estimasi biaya. Tiket servis dibatalkan.';

            $this->addProgressLog($order, $customer, $note ? "{$defaultNote} Catatan: {$note}" : $defaultNote);

            return $order->fresh();
        });
    }

    public function cancelOrder(ServiceOrder $order, User $actor, ?string $reason = null): ServiceOrder
    {
        if (! in_array($order->status, ['pending', 'diagnosing', 'waiting_approval'], true)) {
            throw ValidationException::withMessages([
                'status' => 'Tiket yang sudah dalam pengerjaan atau selesai tidak dapat dibatalkan.',
            ]);
        }

        return DB::transaction(function () use ($order, $actor, $reason) {
            $order->update([
                'status' => 'cancelled',
            ]);

            $this->addProgressLog(
                $order,
                $actor,
                $reason ? "Tiket dibatalkan: {$reason}" : 'Tiket servis dibatalkan.',
            );

            return $order->fresh();
        });
    }

    public function markReadyForPickup(ServiceOrder $order, User $technician, ?string $note = null): ServiceOrder
    {
        if ($order->status !== 'in_progress') {
            throw ValidationException::withMessages([
                'status' => 'Hanya tiket berstatus sedang dikerjakan yang dapat ditandai siap diambil.',
            ]);
        }

        return DB::transaction(function () use ($order, $technician, $note) {
            $order->update([
                'status' => 'ready_for_pickup',
            ]);

            $this->addProgressLog(
                $order,
                $technician,
                $note ?: 'Perbaikan selesai diuji. Perangkat siap dibayar dan diambil pelanggan.',
            );

            return $order->fresh();
        });
    }

    public function addProgressLog(ServiceOrder $order, User $actor, string $note): ServiceLog
    {
        return ServiceLog::create([
            'service_order_id' => $order->id,
            'user_id' => $actor->id,
            'status_snapshot' => $order->status,
            'note' => $note,
        ]);
    }
}
