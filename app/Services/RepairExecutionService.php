<?php

namespace App\Services;

use App\Models\ServiceCatalog;
use App\Models\ServiceOrder;
use App\Models\ServiceOrderItem;
use App\Models\ServiceOrderPart;
use App\Models\SparePart;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RepairExecutionService
{
    public function __construct(
        private readonly ServiceOrderService $orderService,
    ) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public function addServiceItem(ServiceOrder $order, User $actor, array $data): ServiceOrderItem
    {
        $this->ensureEditable($order);

        return DB::transaction(function () use ($order, $actor, $data) {
            $catalogId = $data['service_catalog_id'] ?? null;
            $description = $data['description'] ?? '';
            $fee = $data['fee'] ?? 0;

            if ($catalogId) {
                $catalog = ServiceCatalog::findOrFail($catalogId);
                $description = $description !== '' ? $description : $catalog->name;
                $fee = $data['fee'] !== null && $data['fee'] !== '' ? $data['fee'] : $catalog->base_price;
            }

            $item = ServiceOrderItem::create([
                'service_order_id' => $order->id,
                'service_catalog_id' => $catalogId ?: null,
                'description' => $description,
                'fee' => $fee,
            ]);

            $this->orderService->addProgressLog(
                $order,
                $actor,
                "Menambahkan rincian jasa: {$item->description}.",
            );

            return $item;
        });
    }

    public function removeServiceItem(ServiceOrder $order, ServiceOrderItem $item, User $actor): void
    {
        $this->ensureEditable($order);

        DB::transaction(function () use ($order, $item, $actor) {
            $desc = $item->description;
            $item->delete();

            $this->orderService->addProgressLog(
                $order,
                $actor,
                "Menghapus rincian jasa: {$desc}.",
            );
        });
    }

    public function addSparePart(ServiceOrder $order, User $actor, int $sparePartId, int $quantity): ServiceOrderPart
    {
        $this->ensureEditable($order);

        return DB::transaction(function () use ($order, $actor, $sparePartId, $quantity) {
            $sparePart = SparePart::whereKey($sparePartId)->lockForUpdate()->firstOrFail();

            if ($sparePart->stock < $quantity) {
                throw ValidationException::withMessages([
                    'quantity' => "Stok {$sparePart->name} tidak mencukupi (tersedia: {$sparePart->stock}).",
                ]);
            }

            $sparePart->decrement('stock', $quantity);

            $unitPrice = (float) $sparePart->unit_price;
            $subtotal = $unitPrice * $quantity;

            $partUsage = ServiceOrderPart::create([
                'service_order_id' => $order->id,
                'spare_part_id' => $sparePart->id,
                'quantity' => $quantity,
                'unit_price' => $unitPrice,
                'subtotal' => $subtotal,
            ]);

            $this->orderService->addProgressLog(
                $order,
                $actor,
                "Menggunakan sparepart: {$sparePart->name} (x{$quantity}).",
            );

            return $partUsage;
        });
    }

    public function removeSparePart(ServiceOrder $order, ServiceOrderPart $orderPart, User $actor): void
    {
        $this->ensureEditable($order);

        DB::transaction(function () use ($order, $orderPart, $actor) {
            $sparePart = SparePart::whereKey($orderPart->spare_part_id)->lockForUpdate()->firstOrFail();
            $sparePart->increment('stock', $orderPart->quantity);

            $name = $sparePart->name;
            $qty = $orderPart->quantity;
            $orderPart->delete();

            $this->orderService->addProgressLog(
                $order,
                $actor,
                "Membatalkan pemakaian sparepart: {$name} (x{$qty}), stok dikembalikan.",
            );
        });
    }

    private function ensureEditable(ServiceOrder $order): void
    {
        if (! in_array($order->status, ['in_progress', 'ready_for_pickup'], true)) {
            throw ValidationException::withMessages([
                'status' => 'Jasa dan sparepart hanya dapat diubah saat perbaikan sedang berjalan atau sebelum dibayar.',
            ]);
        }
    }
}
